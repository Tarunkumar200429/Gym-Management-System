-- Pheonix Gym database
-- Run this whole file once in MySQL (Workbench or: mysql -u root -p < schema.sql)

DROP DATABASE IF EXISTS pheonix_gym;
CREATE DATABASE pheonix_gym CHARACTER SET utf8mb4;
USE pheonix_gym;

CREATE TABLE plans (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(50)  NOT NULL,
  months     INT          NOT NULL,
  price      INT          NOT NULL,
  perks      VARCHAR(255) NOT NULL DEFAULT '',   -- perks separated by |
  is_popular TINYINT(1)   NOT NULL DEFAULT 0
);

CREATE TABLE members (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  phone       VARCHAR(20),
  plan_id     INT NOT NULL,
  start_date  DATE NOT NULL,
  expiry_date DATE NOT NULL,
  FOREIGN KEY (plan_id) REFERENCES plans(id)
);

-- Payments stay in the books even if a member is removed (member_id becomes NULL,
-- member_name keeps who paid).
CREATE TABLE payments (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  member_id   INT NULL,
  member_name VARCHAR(100) NOT NULL,
  plan_id     INT NOT NULL,
  amount      INT NOT NULL,
  paid_on     DATE NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE SET NULL,
  FOREIGN KEY (plan_id)   REFERENCES plans(id)
);

CREATE TABLE attendance (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  member_id  INT NOT NULL,
  check_in   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE,
  INDEX (check_in)
);

-- ---------- Sample data ----------
INSERT INTO plans (name, months, price, perks, is_popular) VALUES
  ('Monthly',   1,  1200, 'Gym floor access|Locker room|Open 5 AM – 10 PM', 0),
  ('Quarterly', 3,  3300, 'Everything in Monthly|1 trainer assessment|Diet chart', 1),
  ('Annual',    12, 11000,'Everything in Quarterly|Monthly body analysis|2 guest passes', 0);

INSERT INTO members (name, phone, plan_id, start_date, expiry_date)
SELECT s.name, s.phone, p.id,
       DATE_SUB(CURDATE(), INTERVAL s.ago DAY),
       DATE_ADD(DATE_SUB(CURDATE(), INTERVAL s.ago DAY), INTERVAL p.months MONTH)
FROM (
  SELECT 'Arjun Reddy' AS name, '98480 11234' AS phone, 'Monthly'   AS plan, 20  AS ago UNION ALL
  SELECT 'Sneha Kapoor',  '99890 55671', 'Quarterly', 50  UNION ALL
  SELECT 'Rahul Verma',   '90100 22345', 'Annual',    120 UNION ALL
  SELECT 'Divya Nair',    '98660 77812', 'Monthly',   33  UNION ALL
  SELECT 'Kiran Kumar',   '97010 44521', 'Quarterly', 95  UNION ALL
  SELECT 'Meera Joshi',   '88850 12098', 'Monthly',   5   UNION ALL
  SELECT 'Faisal Khan',   '99120 66743', 'Annual',    200 UNION ALL
  SELECT 'Pooja Rao',     '96660 31987', 'Quarterly', 30  UNION ALL
  SELECT 'Vikram Singh',  '90320 88415', 'Monthly',   28  UNION ALL
  SELECT 'Ananya Das',    '98490 20764', 'Monthly',   62  UNION ALL
  SELECT 'Sai Teja',      '91770 53320', 'Quarterly', 80  UNION ALL
  SELECT 'Lakshmi Devi',  '99590 41276', 'Annual',    10
) s
JOIN plans p ON p.name = s.plan;

INSERT INTO payments (member_id, member_name, plan_id, amount, paid_on)
SELECT m.id, m.name, m.plan_id, p.price, m.start_date
FROM members m JOIN plans p ON p.id = m.plan_id;

INSERT INTO attendance (member_id, check_in)
SELECT m.id,
       TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL d.n DAY),
                 MAKETIME(5 + (m.id * 3 + d.n) % 14, (m.id * 7) % 60, 0))
FROM members m
JOIN (SELECT 0 n UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5
      UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10
      UNION SELECT 11 UNION SELECT 12 UNION SELECT 13) d
WHERE (m.id + d.n) % 3 = 0
  AND DATE_SUB(CURDATE(), INTERVAL d.n DAY) BETWEEN m.start_date AND m.expiry_date;
