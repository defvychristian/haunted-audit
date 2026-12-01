// Three built-in demo sites: complete, hand-written HTML documents.
// Real text throughout — no lorem ipsum. Each one is chosen to land in a
// different score band so a judge understands the tool in one click.

export interface DemoSite {
  id: 'good' | 'mediocre' | 'terrible'
  name: string
  tagline: string
  html: string
}

export const DEMO_SITES: DemoSite[] = [
  {
    id: 'good',
    name: 'Sunrise Bakery',
    tagline: 'A healthy example site — it should be almost ghost-free.',
    html: `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Sunrise Bakery — Fresh Bread Every Morning</title>
<meta name="description" content="Sunrise Bakery bakes fresh bread every morning in Surabaya. Order sourdough, croissants, and birthday cakes for pickup in store.">
<meta property="og:title" content="Sunrise Bakery — Fresh Bread Every Morning">
<meta property="og:description" content="Fresh bread every morning in Surabaya. Order sourdough, croissants, and birthday cakes.">
<meta property="og:image" content="https://example.com/fresh-bread.jpg">
<link rel="icon" href="/favicon.svg">
</head>
<body>
<header>
<h1>Sunrise Bakery</h1>
<p>Fresh bread, baked every morning since 2010.</p>
<nav><a href="https://example.com/menu">Menu</a> <a href="https://example.com/about">About Us</a> <a href="https://example.com/contact">Contact</a></nav>
</header>
<main>
<section>
<h2>Our Signature Breads</h2>
<p>We start every day at three in the morning, while the city is still asleep and the first oven is warming up. Our sourdough ferments for eighteen hours with a natural starter we have cared for for more than a decade. The result is bread with a crisp crust, a soft crumb, and a gentle, balanced tang. Every loaf is baked in small batches, so nobody waits too long and nothing is left over for too long.</p>
<p>Besides sourdough, we also make butter croissants folded into twenty-seven layers, chocolate-filled pull-apart bread that always sells out before nine o’clock, and whole-wheat loaves for customers who watch their fibre intake. We buy every ingredient from farmers and ranchers in East Java, and we write the origin of each ingredient on the chalkboard near the till so customers know exactly what they are eating.</p>
<img src="https://example.com/sourdough.jpg" alt="Freshly baked sourdough loaf with a golden crust, just out of the oven">
<img src="https://example.com/croissant.jpg" alt="Layered butter croissants on a wooden tray">
</section>
<section>
<h2>How to Order</h2>
<p>You can order through this website, by text message, or by coming straight to the shop at 12 Merdeka Street. For birthday cakes, we ask for orders at least three days in advance so the decorating team has time to prepare the design you want. We offer chocolate, vanilla, pandan, and cheese flavours, in sizes from sixteen centimetres to thirty centimetres.</p>
<h3>Delivery</h3>
<p>We deliver across Surabaya with our own couriers, so the bread arrives warm and undamaged. Orders placed before ten in the morning are delivered the same day, while later orders arrive the next morning. Delivery fees are based on distance and we always state them before you confirm your order, so there are no hidden charges.</p>
<h3>Weekly Subscription</h3>
<p>Regular customers can join our weekly subscription and receive a different bread box every Monday and Thursday. Each subscription box always contains one large loaf, two small loaves, and one surprise snack from the kitchen. Many of our customers have subscribed for years and treat the box as part of their family breakfast routine.</p>
<img src="https://example.com/bakery.jpg" alt="Inside Sunrise Bakery with wooden bread shelves">
</section>
<section>
<h2>Visit Us</h2>
<p>Our shop is open every day from six in the morning until eight in the evening, except on major holidays. On weekends we run short baking classes for children, and on the first Sunday of every month we invite a guest baker from another city to share recipes and stories. Come by, taste something, and ask our team anything — they love explaining the process behind every loaf.</p>
<p>For the latest news about seasonal menus and baking classes, follow us through the links below or visit our contact page. We always reply within one working day and love hearing your suggestions about which bread we should bake next.</p>
<a href="https://example.com/order">Order Now</a>
<a href="https://example.com/faq">Frequently Asked Questions</a>
</section>
</main>
<footer><p>© 2026 Sunrise Bakery, Surabaya.</p></footer>
</body>
</html>`,
  },
  {
    id: 'mediocre',
    name: 'Jaya Auto Repair',
    tagline: 'A decent example site, but a few ghosts have settled in.',
    html: `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Jaya Auto Repair — The Most Trusted and Best Auto Repair Shop in Surabaya Since 1998</title>
<meta name="description" content="Trusted auto repair shop.">
<meta property="og:title" content="Jaya Auto Repair">
<meta property="og:description" content="Trusted auto repair in Surabaya since 1998.">
<link rel="icon" href="/favicon.svg">
</head>
<body>
<header>
<h1>Jaya Auto Repair</h1>
<h1>Car Service</h1>
<p>Trusted auto repair in Surabaya since 1998.</p>
<nav><a href="https://example.com/services">Services</a> <a href="https://example.com/pricing">Pricing</a></nav>
</header>
<main>
<section>
<h2>Regular Service</h2>
<p>We handle regular service for all car brands, from oil changes and brake checks to engine tune-ups. Our technicians are experienced and use modern equipment to make sure your car leaves in top condition.</p>
<img src="https://example.com/mechanic.jpg" alt="Mechanic inspecting a car engine">
<img src="https://example.com/oil.jpg">
<img src="https://example.com/tire.jpg" alt="">
</section>
<section>
<h2>Genuine Spare Parts</h2>
<p>We only use genuine, warrantied spare parts. Our stock is complete for Japanese and European cars, and special orders arrive within two to three working days. Customers can wait in our comfortable lounge with a coffee.</p>
<img src="https://example.com/parts.jpg">
<img src="https://example.com/lounge.jpg" alt="Repair shop waiting lounge with chairs and coffee">
</section>
<section>
<h2>Contact Us</h2>
<p>Visit our shop at 45 Gubeng Raya Street, or call us to book a service appointment. We are open Monday to Saturday, eight in the morning to five in the afternoon.</p>
<a href="https://example.com/booking">Book a Service</a>
</section>
</main>
<footer><p>© 2026 Jaya Auto Repair.</p></footer>
</body>
</html>`,
  },
  {
    id: 'terrible',
    name: 'The Mystery Site',
    tagline: 'A site full of ghosts — almost every room is haunted.',
    html: `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
</head>
<body>
<h2>Welcome</h2>
<p>Hello.</p>
<h4>Our Products</h4>
<p>We sell stuff. Lots of stuff. Good stuff. Buy now.</p>
<img src="photo1.jpg">
<img src="photo2.jpg">
<img src="photo3.jpg">
<img src="photo4.jpg">
<a href="#">Click here</a>
<a href="">Click this too</a>
<a href="http://old-example.com/promo">Old promo</a>
<a href="http://old-example.com/catalogue">Catalogue</a>
<p>Contact us. Thanks for visiting.</p>
</body>
</html>`,
  },
]
