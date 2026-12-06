-- Run AFTER schema.sql, once, on a fresh database. Generates realistic sample data.
insert into products (name, category, price) values
 ('Solar Lantern','Home',18),('Phone Charger','Electronics',9),('Bluetooth Speaker','Electronics',32),
 ('Cooking Oil 2L','Groceries',6),('Maize Meal 10kg','Groceries',8),('School Backpack','Fashion',22),
 ('Sneakers','Fashion',35),('Water Bottle','Home',7),('Power Bank','Electronics',20),('Blanket','Home',15);

insert into customers (name, email, city, joined_at)
select (array['Tendai','Rudo','Farai','Chipo','Tatenda','Nyasha','Kuda','Tariro','Blessing','Ruvimbo'])[1 + i % 10]
       || ' ' || (array['Moyo','Ncube','Dube','Sibanda','Chikwanha','Mutasa','Banda','Phiri'])[1 + (i / 10) % 8],
       'customer' || i || '@example.com',
       (array['Harare','Bulawayo','Mutare','Gweru','Masvingo'])[1 + i % 5],
       current_date - (random() * 400)::int
from generate_series(1, 40) i;

insert into orders (customer_id, product_id, qty, total, created_at)
select s.c, s.p, s.q, s.q * pr.price, now() - ((1 - sqrt(random())) * 180) * interval '1 day'
from (select 1 + (random() * 39)::int c, 1 + (random() * 9)::int p, 1 + (random() * 2)::int q from generate_series(1, 600)) s
join products pr on pr.id = s.p;
