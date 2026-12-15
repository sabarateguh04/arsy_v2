# Validasi geometri wilayah Polres

Sumber batas: kabupaten/kota resmi berkode Kemendagri, WGS84, urutan koordinat [lng, lat].
Pemetaan di `public/data/wilayah/polres-wilayah.json` memakai `polresId`, bukan pencocokan nama saat peta digambar.
Satuan tanpa kode tidak digambar.

- Polres di katalog: 511
- Polres punya geometri: 500
- Polda punya geometri: 34
- Tanpa geometri: 11
- Geometri tidak valid: 0
- Titik uji di luar Polda: 0
- Polygon tumpang tindih: 0
- Uji Bogor Kota: kode 32.71 KOTA BOGOR. Bbox -6.681..-6.515 lintang, 106.736..106.849 bujur. Titik uji -6.667, 106.820. Target pusat kota sekitar -6.595, 106.816.

## Tanpa geometri

- Sumatera Utara / Pelabuhan Belawan (id 35): Polres pelabuhan, tidak ada batas kab/kota
- Jakarta Raya / Metro Tangerang (id 153): POLRES METRO TANGERANG bentrok dengan POLRES TANGERANG, KAB (36.03) dan POLRESTA TANGERANG (36.71); tidak digandakan
- Jakarta Raya / Pelabuhan Tanjung Priok (id 159): Polres pelabuhan, tidak ada batas kab/kota
- Jakarta Raya / Bandara Soekarno Hatta Kota (id 158): Polres bandara, tidak ada batas kab/kota
- Jawa Timur / Pelabuhan Tanjung Perak (id 237): Polres pelabuhan, tidak ada batas kab/kota
- Bali / Bandara I Gusti Ngurah Rai (id 820): Polres bandara, tidak ada batas kab/kota
- Sulawesi Selatan / Pelabuhan Makassar (id 352): Polres pelabuhan, tidak ada batas kab/kota
- Jawa Barat / Cirebon Kota (id 170): kode 32.74 sudah dipakai Cirebon Kota; polygon tidak digandakan
- Jawa Barat / Bandung Kota (id 181): kode 32.73 sudah dipakai Bandung Kota; polygon tidak digandakan
- Jawa Tengah / Magelang Kota (id 208): kode 33.71 sudah dipakai Magelang Kota; polygon tidak digandakan
- Maluku / Maluku Tenggara Barat (id 424): kode 81.03 sudah dipakai Kepulauan Tanimbar; polygon tidak digandakan

## Geometri tidak valid

Tidak ada.

## Di luar wilayah Polda

Tidak ada.

## Tumpang tindih

Tidak ada tumpang tindih di atas ambang 0.0008 derajat persegi.

## Catatan pemetaan

- Kepulauan Riau|62 Barelang Kota: Polresta Barelang = Kota Batam (Batam, Rempang, Galang), kode 21.71
- Maluku|420 P.Ambon Dan P.P. Lease Kota: Geometri yang dipakai hanya Kota Ambon (81.71). Pulau-pulau Lease tidak digabung karena daftar kecamatan resmi tidak tersedia
- Maluku|424: Nama lama Maluku Tenggara Barat memakai kode yang sama dengan Kabupaten Kepulauan Tanimbar (81.03); polygon tidak digandakan
- Sumatera Utara|32 Toba Samosir: Nama lama Toba Samosir; batas resmi sekarang Kabupaten Toba (12.12)
