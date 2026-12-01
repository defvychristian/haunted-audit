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
    name: 'Toko Roti Sari Pagi',
    tagline: 'Contoh situs yang sehat — seharusnya hampir tidak berhantu.',
    html: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Toko Roti Sari Pagi — Roti Segar Setiap Pagi</title>
<meta name="description" content="Toko Roti Sari Pagi memanggang roti segar setiap pagi di Surabaya. Pesan roti sourdough, croissant, dan kue ulang tahun untuk diambil di toko.">
<meta property="og:title" content="Toko Roti Sari Pagi — Roti Segar Setiap Pagi">
<meta property="og:description" content="Roti segar setiap pagi di Surabaya. Pesan sourdough, croissant, dan kue ulang tahun.">
<meta property="og:image" content="https://example.com/roti-segar.jpg">
<link rel="icon" href="/favicon.svg">
</head>
<body>
<header>
<h1>Toko Roti Sari Pagi</h1>
<p>Roti segar, dipanggang setiap pagi sejak tahun 2010.</p>
<nav><a href="https://example.com/menu">Menu</a> <a href="https://example.com/tentang">Tentang Kami</a> <a href="https://example.com/kontak">Kontak</a></nav>
</header>
<main>
<section>
<h2>Roti Andalan Kami</h2>
<p>Kami memulai setiap hari pada pukul tiga pagi, ketika kota masih tidur dan oven pertama mulai menyala. Adonan sourdough kami difermentasi selama delapan belas jam dengan ragi alami yang sudah kami rawat selama lebih dari satu dekade. Hasilnya adalah roti dengan kulit yang renyah, isi yang lembut, dan rasa asam yang halus dan seimbang. Setiap roti dipanggang dalam jumlah kecil supaya tidak ada yang menunggu terlalu lama dan tidak ada yang tersisa terlalu banyak.</p>
<p>Selain sourdough, kami juga membuat croissant mentega yang dilipat sebanyak dua puluh tujuh lapisan, roti sobek isi cokelat yang selalu habis sebelum pukul sembilan, dan roti gandum utuh untuk pelanggan yang menjaga asupan serat. Semua bahan kami beli dari petani dan peternak di Jawa Timur, dan kami menuliskan asal setiap bahan di papan tulis dekat kasir supaya pelanggan tahu persis apa yang mereka makan.</p>
<img src="https://example.com/sourdough.jpg" alt="Roti sourdough yang baru keluar dari oven dengan kulit kecokelatan">
<img src="https://example.com/croissant.jpg" alt="Croissant mentega berlapis di atas nampan kayu">
</section>
<section>
<h2>Cara Memesan</h2>
<p>Pesanan bisa dilakukan melalui situs ini, melalui pesan singkat, atau langsung datang ke toko di Jalan Merdeka nomor dua belas. Untuk kue ulang tahun, kami meminta pemesanan paling lambat tiga hari sebelumnya supaya tim dekorasi punya waktu menyiapkan hiasan sesuai permintaan. Kami menyediakan pilihan rasa cokelat, vanila, pandan, dan keju, dengan ukuran mulai dari enam belas sentimeter sampai tiga puluh sentimeter.</p>
<h3>Pengiriman</h3>
<p>Kami mengantar pesanan ke seluruh kota Surabaya dengan kurir kami sendiri, supaya roti sampai dalam keadaan hangat dan tidak rusak di perjalanan. Pesanan yang masuk sebelum pukul sepuluh pagi diantar pada hari yang sama, sementara pesanan setelah itu diantar keesokan paginya. Biaya pengiriman dihitung berdasarkan jarak dan selalu kami sampaikan sebelum pelanggan mengonfirmasi pesanan, jadi tidak ada biaya tersembunyi.</p>
<h3>Langganan Mingguan</h3>
<p>Pelanggan tetap bisa bergabung dengan langganan mingguan dan menerima paket roti yang berbeda setiap hari Senin dan Kamis. Paket langganan selalu berisi satu roti besar, dua roti kecil, dan satu camilan kejutan dari dapur. Banyak pelanggan kami yang sudah berlangganan selama bertahun-tahun dan menganggap paket ini sebagai bagian dari rutinitas sarapan keluarga mereka.</p>
<img src="https://example.com/toko.jpg" alt="Bagian dalam Toko Roti Sari Pagi dengan rak roti kayu">
</section>
<section>
<h2>Kunjungi Kami</h2>
<p>Toko kami buka setiap hari mulai pukul enam pagi sampai pukul delapan malam, kecuali hari libur besar. Di akhir pekan kami mengadakan kelas memanggang singkat untuk anak-anak, dan pada hari Minggu pertama setiap bulan kami mengundang pembuat roti tamu dari kota lain untuk berbagi resep dan cerita. Silakan datang, mencicipi, dan bertanya apa saja kepada tim kami yang selalu senang menjelaskan proses di balik setiap roti.</p>
<p>Untuk kabar terbaru tentang menu musiman dan kelas memanggang, ikuti kami melalui tautan di bawah ini atau kunjungi halaman kontak kami. Kami selalu membalas pesan dalam satu hari kerja dan senang mendengar saran dari pelanggan tentang roti apa yang sebaiknya kami buat selanjutnya.</p>
<a href="https://example.com/pesan">Pesan Sekarang</a>
<a href="https://example.com/faq">Pertanyaan Umum</a>
</section>
</main>
<footer><p>© 2026 Toko Roti Sari Pagi, Surabaya.</p></footer>
</body>
</html>`,
  },
  {
    id: 'mediocre',
    name: 'Bengkel Jaya Abadi',
    tagline: 'Contoh situs yang lumayan, tapi ada beberapa hantu yang betah.',
    html: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Bengkel Jaya Abadi — Bengkel Mobil Terpercaya dan Terbaik di Surabaya Sejak Tahun 1998</title>
<meta name="description" content="Bengkel mobil terpercaya.">
<meta property="og:title" content="Bengkel Jaya Abadi">
<meta property="og:description" content="Bengkel mobil terpercaya di Surabaya sejak 1998.">
<link rel="icon" href="/favicon.svg">
</head>
<body>
<header>
<h1>Bengkel Jaya Abadi</h1>
<h1>Layanan Service Mobil</h1>
<p>Bengkel mobil terpercaya di Surabaya sejak tahun 1998.</p>
<nav><a href="https://example.com/layanan">Layanan</a> <a href="https://example.com/harga">Harga</a></nav>
</header>
<main>
<section>
<h2>Service Berkala</h2>
<p>Kami melayani service berkala untuk semua merek mobil, mulai dari ganti oli, pemeriksaan rem, sampai tune up mesin. Teknisi kami berpengalaman dan menggunakan peralatan modern untuk memastikan mobil Anda kembali dalam kondisi prima.</p>
<img src="https://example.com/montir.jpg" alt="Montir sedang memeriksa mesin mobil">
<img src="https://example.com/oli.jpg">
<img src="https://example.com/ban.jpg" alt="">
</section>
<section>
<h2>Sparepart Asli</h2>
<p>Kami hanya memakai sparepart asli dan bergaransi. Stok kami lengkap untuk mobil Jepang dan Eropa, dan pesanan khusus bisa kami datangkan dalam dua sampai tiga hari kerja. Pelanggan bisa menunggu di ruang tunggu yang nyaman sambil menikmati kopi.</p>
<img src="https://example.com/sparepart.jpg">
<img src="https://example.com/ruang-tunggu.jpg" alt="Ruang tunggu bengkel dengan kursi dan kopi">
</section>
<section>
<h2>Hubungi Kami</h2>
<p>Datang langsung ke bengkel kami di Jalan Raya Gubeng nomor empat puluh lima, atau hubungi kami untuk membuat janji service. Kami buka Senin sampai Sabtu pukul delapan pagi sampai lima sore.</p>
<a href="https://example.com/booking">Buat Janji Service</a>
</section>
</main>
<footer><p>© 2026 Bengkel Jaya Abadi.</p></footer>
</body>
</html>`,
  },
  {
    id: 'terrible',
    name: 'Situs Misterius',
    tagline: 'Contoh situs yang penuh hantu — hampir semua ruangan berhantu.',
    html: `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
</head>
<body>
<h2>Selamat Datang</h2>
<p>Halo.</p>
<h4>Produk Kami</h4>
<p>Kami jual barang. Banyak barang. Barang bagus. Beli sekarang.</p>
<img src="foto1.jpg">
<img src="foto2.jpg">
<img src="foto3.jpg">
<img src="foto4.jpg">
<a href="#">Klik di sini</a>
<a href="">Klik juga</a>
<a href="http://contoh-lama.com/promo">Promo lama</a>
<a href="http://contoh-lama.com/katalog">Katalog</a>
<p>Hubungi kami. Terima kasih sudah berkunjung.</p>
</body>
</html>`,
  },
]
