# Campus Mart -- Online Store Web Application

## Project overview

Campus Mart is a student-focused online store web application. Users can
browse product categories, select available brands and variants, add
products to a shopping cart, review quantities and totals, and submit an
order with customer and delivery details.

The application uses HTML, CSS and JavaScript for the user interface,
PHP for server-side order processing, and MySQL for storing orders and
order items.

## How to run the project locally

1.  Install and open XAMPP.
2.  Start **Apache** and **MySQL** from the XAMPP Control Panel.
3.  Copy the `Campus-Mart` project folder into XAMPP's `htdocs`
    directory.
4.  Open phpMyAdmin at `http://localhost/phpmyadmin`.
5.  Create a database named `campus_mart`.
6.  Create the `orders` and `order_items` tables using the SQL
    definitions supplied in the project report (Appendix A).
7.  Check `config/db.php` and make sure its host, database name,
    username and password match your local MySQL setup. The current
    local XAMPP settings are `localhost`, `campus_mart`, `root`, and an
    empty password.
8.  Open `http://localhost/Campus-Mart/` in a browser.
9.  Browse products, add items to the cart, proceed to checkout, and
    submit a test order.

**Important:** PHP features must run on a PHP-enabled server such as
XAMPP. GitHub Pages can host static front-end files but does not execute
PHP. Do not publish real database credentials in a public repository.

## Forms processed by PHP

The **checkout form** in `checkout.html` submits data to
`process-order.php` using the HTTP `POST` method.

The form sends: - Customer full name - Email address - Phone number -
Delivery address - Delivery city - Cart data (selected product names and
quantities)

`process-order.php` validates required fields, email and phone formats,
product names, and quantities. It checks products against the
server-side catalogue in `config/products.php` and recalculates prices
on the server rather than trusting prices submitted by the browser.
Valid orders are saved to the `orders` and `order_items` tables using
prepared statements and a database transaction. On success, the customer
is redirected to `order-confirmation.php`.

**Only the checkout form is currently processed by PHP.**

## Prototype / demonstration features

-   The checkout demonstrates order submission and database storage.
-   There is **no live payment gateway**. No card, bank-transfer, or
    wallet payment is collected or processed.
-   The order confirmation page confirms that the order request was
    recorded; it does not mean payment has been received or verified.
-   Product prices and catalogue entries are demonstration data
    maintained in the project catalogue.
-   User accounts, customer login, live inventory management, delivery
    tracking, and automated order notifications are not part of the
    current implementation unless the group has added them separately.

## Main project files

-   `index.html` -- home page
-   `about.html` -- About Us page (confirm that this file is included in
    the final project folder)
-   `products.html` -- product catalogue and product selection
-   `cart.html` -- shopping cart
-   `checkout.html` -- checkout form
-   `process-order.php` -- validates and processes checkout submissions
-   `order-confirmation.php` -- displays the order confirmation
-   `config/db.php` -- database connection
-   `config/products.php` -- server-side approved product catalogue and
    prices
-   `css/` -- stylesheets
-   `js/` -- JavaScript files

## Group notes

Before submission, confirm the final page/file list against the actual
project folder, add any other prototype features the group has, and
complete the References section of the report with the sources actually
used.
