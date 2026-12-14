const fs = require("fs");
const path = require("path");

const FALLBACK_IMAGE = "/img/brand/arsy-news-fallback.svg";
const DEFAULT_BASE_URL = "https://lse.djalu.co.id/api/v1";
const DEFAULT_PROJECT_ID = "fc873a1e-5307-47fd-9967-1094d92cbde0";
const DEFAULT_TTL_MS = 180000;
const REQUEST_TIMEOUT_MS = 12000;
const MAX_FETCH_PAGES = 2;
const PAGE_LIMIT = 100;

const MONTHS_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const PLATFORM_META = {
  WEBSITE: { label: "Berita Online", short: "Web", icon: "fa-newspaper", fmtIcon: "fa-globe", isVideo: false },
  YOUTUBE: { label: "YouTube", short: "YouTube", icon: "fa-brands fa-youtube", fmtIcon: "fa-clapperboard", isVideo: true },
  TIKTOK: { label: "TikTok", short: "TikTok", icon: "fa-brands fa-tiktok", fmtIcon: "fa-clapperboard", isVideo: true },
  INSTAGRAM: { label: "Instagram", short: "Instagram", icon: "fa-brands fa-instagram", fmtIcon: "fa-camera", isVideo: false },
  X: { label: "X (Twitter)", short: "X", icon: "fa-brands fa-x-twitter", fmtIcon: "fa-hashtag", isVideo: false },
  TWITTER: { label: "X (Twitter)", short: "X", icon: "fa-brands fa-x-twitter", fmtIcon: "fa-hashtag", isVideo: false },
  FACEBOOK: { label: "Facebook", short: "Facebook", icon: "fa-brands fa-facebook", fmtIcon: "fa-share-nodes", isVideo: false },
  THREADS: { label: "Threads", short: "Threads", icon: "fa-at", fmtIcon: "fa-hashtag", isVideo: false }
};

const TONE_CYCLE = ["kampanye", "edukasi", "zero", "info"];

// Verified inland capital-city coordinates for all 38 Indonesian provinces
// (prevents archipelago bounding-box centroids like Kepulauan Riau / Maluku / NTT from landing in the sea)
const PROVINCE_LAND_COORDS = {
  "Aceh": { lng: 95.3238, lat: 5.5483 },
  "Sumatera Utara": { lng: 98.6722, lat: 3.5952 },
  "Sumatera Barat": { lng: 100.4172, lat: -0.9471 },
  "Riau": { lng: 101.4478, lat: 0.5071 },
  "Kepulauan Riau": { lng: 104.4583, lat: 0.9186 },
  "Jambi": { lng: 103.6131, lat: -1.6101 },
  "Sumatera Selatan": { lng: 104.7754, lat: -2.9761 },
  "Kepulauan Bangka Belitung": { lng: 106.1167, lat: -2.1316 },
  "Bengkulu": { lng: 102.2655, lat: -3.7928 },
  "Lampung": { lng: 105.2667, lat: -5.4292 },
  "Jakarta Raya": { lng: 106.8272, lat: -6.1754 },
  "Banten": { lng: 106.1503, lat: -6.1200 },
  "Jawa Barat": { lng: 107.6191, lat: -6.9175 },
  "Jawa Tengah": { lng: 110.4167, lat: -6.9932 },
  "Yogyakarta": { lng: 110.3695, lat: -7.7956 },
  "Jawa Timur": { lng: 112.7521, lat: -7.2575 },
  "Bali": { lng: 115.2126, lat: -8.6500 },
  "Nusa Tenggara Barat": { lng: 116.1165, lat: -8.5833 },
  "Nusa Tenggara Timur": { lng: 123.6070, lat: -10.1772 },
  "Kalimantan Barat": { lng: 109.3425, lat: -0.0263 },
  "Kalimantan Tengah": { lng: 113.9213, lat: -2.2161 },
  "Kalimantan Selatan": { lng: 114.8315, lat: -3.4422 },
  "Kalimantan Timur": { lng: 117.1536, lat: -0.5022 },
  "Kalimantan Utara": { lng: 117.3667, lat: 2.8375 },
  "Sulawesi Utara": { lng: 124.8421, lat: 1.4748 },
  "Gorontalo": { lng: 123.0595, lat: 0.5435 },
  "Sulawesi Tengah": { lng: 119.8707, lat: -0.8917 },
  "Sulawesi Barat": { lng: 118.8973, lat: -2.6748 },
  "Sulawesi Selatan": { lng: 119.4550, lat: -5.1477 },
  "Sulawesi Tenggara": { lng: 122.5151, lat: -3.9985 },
  "Maluku": { lng: 128.1814, lat: -3.6954 },
  "Maluku Utara": { lng: 127.5600, lat: 0.7350 },
  "Papua Barat": { lng: 134.0620, lat: -0.8615 },
  "Papua Barat Daya": { lng: 131.3200, lat: -0.8762 },
  "Papua Tengah": { lng: 135.5300, lat: -3.3950 },
  "Papua Pegunungan": { lng: 138.9436, lat: -4.0981 },
  "Papua Selatan": { lng: 140.4018, lat: -8.4932 },
  "Papua": { lng: 140.6600, lat: -2.6000 }
};

// Canonical Polda (Provinsi) aliases matching indonesia-simplified.json `properties.name`
const POLDA_ALIASES = [
  ["Jakarta Raya", ["jakarta raya", "dki jakarta", "polda metro jaya", "metro jaya", "jakarta"]],
  ["Aceh", ["aceh", "nanggroe aceh darussalam", "nad"]],
  ["Sumatera Utara", ["sumatera utara", "sumut"]],
  ["Sumatera Barat", ["sumatera barat", "sumbar"]],
  ["Riau", ["riau"]],
  ["Kepulauan Riau", ["kepulauan riau", "kepri"]],
  ["Jambi", ["jambi"]],
  ["Sumatera Selatan", ["sumatera selatan", "sumsel"]],
  ["Kepulauan Bangka Belitung", ["kepulauan bangka belitung", "bangka belitung", "babel"]],
  ["Bengkulu", ["bengkulu"]],
  ["Lampung", ["lampung"]],
  ["Banten", ["banten"]],
  ["Jawa Barat", ["jawa barat", "jabar"]],
  ["Jawa Tengah", ["jawa tengah", "jateng"]],
  ["Yogyakarta", ["yogyakarta", "di yogyakarta", "diy", "jogjakarta", "jogja"]],
  ["Jawa Timur", ["jawa timur", "jatim"]],
  ["Bali", ["bali"]],
  ["Nusa Tenggara Barat", ["nusa tenggara barat", "ntb", "lombok", "sumbawa"]],
  ["Nusa Tenggara Timur", ["nusa tenggara timur", "ntt", "flores", "timor"]],
  ["Kalimantan Barat", ["kalimantan barat", "kalbar"]],
  ["Kalimantan Tengah", ["kalimantan tengah", "kalteng"]],
  ["Kalimantan Selatan", ["kalimantan selatan", "kalsel"]],
  ["Kalimantan Timur", ["kalimantan timur", "kaltim"]],
  ["Kalimantan Utara", ["kalimantan utara", "kaltara"]],
  ["Sulawesi Utara", ["sulawesi utara", "sulut"]],
  ["Gorontalo", ["gorontalo"]],
  ["Sulawesi Tengah", ["sulawesi tengah", "sulteng"]],
  ["Sulawesi Barat", ["sulawesi barat", "sulbar"]],
  ["Sulawesi Selatan", ["sulawesi selatan", "sulsel"]],
  ["Sulawesi Tenggara", ["sulawesi tenggara", "sultra"]],
  ["Maluku", ["maluku"]],
  ["Maluku Utara", ["maluku utara", "malut"]],
  ["Papua Barat Daya", ["papua barat daya", "papua bd"]],
  ["Papua Barat", ["papua barat"]],
  ["Papua Tengah", ["papua tengah"]],
  ["Papua Pegunungan", ["papua pegunungan"]],
  ["Papua Selatan", ["papua selatan"]],
  ["Papua", ["papua"]]
];

// Extra city/regency/polres aliases & coordinates (for regions not in the 102 urban polygons)
const EXTRA_PLACES = [
  { polda: "Jakarta Raya", polres: "Jakarta Barat", aliases: ["jakarta barat", "jakbar", "polres jakbar"], lng: 106.7588, lat: -6.1683 },
  { polda: "Jakarta Raya", polres: "Jakarta Pusat", aliases: ["jakarta pusat", "jakpus", "polres jakpus", "monas", "sudirman", "thamrin"], lng: 106.8272, lat: -6.1754 },
  { polda: "Jakarta Raya", polres: "Jakarta Selatan", aliases: ["jakarta selatan", "jaksel", "polres jaksel"], lng: 106.8106, lat: -6.2615 },
  { polda: "Jakarta Raya", polres: "Jakarta Timur", aliases: ["jakarta timur", "jaktim", "polres jaktim"], lng: 106.9004, lat: -6.2250 },
  { polda: "Jakarta Raya", polres: "Jakarta Utara", aliases: ["jakarta utara", "jakut", "polres jakut", "tanjung priok"], lng: 106.8827, lat: -6.1384 },
  { polda: "Jakarta Raya", polres: "Tangerang Selatan", aliases: ["tangerang selatan", "tangsel", "bsd", "serpong"], lng: 106.7180, lat: -6.2889 },
  { polda: "Jakarta Raya", polres: "Tangerang", aliases: ["tangerang", "soekarno hatta", "bandara soetta"], lng: 106.6300, lat: -6.1783 },
  { polda: "Jakarta Raya", polres: "Depok", aliases: ["depok", "margonda"], lng: 106.8224, lat: -6.4025 },
  { polda: "Jakarta Raya", polres: "Bekasi", aliases: ["bekasi", "cikarang"], lng: 106.9924, lat: -6.2383 },
  { polda: "Jawa Barat", polres: "Bandung", aliases: ["bandung", "ciwidey", "lembang", "soreang", "padalarang"], lng: 107.6191, lat: -6.9175 },
  { polda: "Jawa Barat", polres: "Bogor", aliases: ["bogor", "puncak", "cibinong", "sentul"], lng: 106.8060, lat: -6.5971 },
  { polda: "Jawa Barat", polres: "Karawang", aliases: ["karawang", "cikampek", "tol japek"], lng: 107.3070, lat: -6.3227 },
  { polda: "Jawa Barat", polres: "Purwakarta", aliases: ["purwakarta", "cipularang"], lng: 107.4433, lat: -6.5569 },
  { polda: "Jawa Barat", polres: "Subang", aliases: ["subang", "cipali"], lng: 107.7633, lat: -6.5714 },
  { polda: "Jawa Barat", polres: "Garut", aliases: ["garut"], lng: 107.9087, lat: -7.2279 },
  { polda: "Jawa Barat", polres: "Indramayu", aliases: ["indramayu"], lng: 108.3200, lat: -6.3276 },
  { polda: "Jawa Barat", polres: "Majalengka", aliases: ["majalengka"], lng: 108.2279, lat: -6.8364 },
  { polda: "Jawa Barat", polres: "Kuningan", aliases: ["kuningan"], lng: 108.4831, lat: -6.9765 },
  { polda: "Jawa Barat", polres: "Cianjur", aliases: ["cianjur"], lng: 107.1425, lat: -6.8168 },
  { polda: "Jawa Barat", polres: "Sumedang", aliases: ["sumedang", "cisumdawu"], lng: 107.9235, lat: -6.8381 },
  { polda: "Jawa Barat", polres: "Ciamis", aliases: ["ciamis", "pangandaran"], lng: 108.3534, lat: -7.3257 },
  { polda: "Jawa Tengah", polres: "Surakarta", aliases: ["surakarta", "solo", "polresta solo"], lng: 110.8243, lat: -7.5755 },
  { polda: "Jawa Tengah", polres: "Blora", aliases: ["blora"], lng: 111.4189, lat: -6.9698 },
  { polda: "Jawa Tengah", polres: "Kudus", aliases: ["kudus"], lng: 110.8405, lat: -6.8048 },
  { polda: "Jawa Tengah", polres: "Pati", aliases: ["pati"], lng: 111.0380, lat: -6.7559 },
  { polda: "Jawa Tengah", polres: "Demak", aliases: ["demak"], lng: 110.6396, lat: -6.8948 },
  { polda: "Jawa Tengah", polres: "Kendal", aliases: ["kendal"], lng: 110.2037, lat: -6.9261 },
  { polda: "Jawa Tengah", polres: "Batang", aliases: ["batang"], lng: 109.7305, lat: -6.9080 },
  { polda: "Jawa Tengah", polres: "Pemalang", aliases: ["pemalang"], lng: 109.3809, lat: -6.8906 },
  { polda: "Jawa Tengah", polres: "Brebes", aliases: ["brebes", "pejagan"], lng: 109.0424, lat: -6.8732 },
  { polda: "Jawa Tengah", polres: "Cilacap", aliases: ["cilacap"], lng: 109.0154, lat: -7.7279 },
  { polda: "Jawa Tengah", polres: "Banyumas", aliases: ["banyumas", "purwokerto"], lng: 109.2344, lat: -7.4243 },
  { polda: "Jawa Tengah", polres: "Kebumen", aliases: ["kebumen"], lng: 109.6544, lat: -7.6687 },
  { polda: "Jawa Tengah", polres: "Purworejo", aliases: ["purworejo"], lng: 110.0080, lat: -7.7126 },
  { polda: "Jawa Tengah", polres: "Klaten", aliases: ["klaten"], lng: 110.6026, lat: -7.7058 },
  { polda: "Jawa Tengah", polres: "Boyolali", aliases: ["boyolali"], lng: 110.5960, lat: -7.5333 },
  { polda: "Jawa Tengah", polres: "Sragen", aliases: ["sragen"], lng: 111.0222, lat: -7.4267 },
  { polda: "Jawa Tengah", polres: "Sukoharjo", aliases: ["sukoharjo"], lng: 110.8364, lat: -7.6833 },
  { polda: "Jawa Tengah", polres: "Karanganyar", aliases: ["karanganyar"], lng: 110.9508, lat: -7.5961 },
  { polda: "Jawa Tengah", polres: "Wonogiri", aliases: ["wonogiri"], lng: 110.9259, lat: -7.8138 },
  { polda: "Jawa Tengah", polres: "Jepara", aliases: ["jepara"], lng: 110.6688, lat: -6.5888 },
  { polda: "Jawa Tengah", polres: "Rembang", aliases: ["rembang"], lng: 111.3416, lat: -6.7086 },
  { polda: "Jawa Tengah", polres: "Grobogan", aliases: ["grobogan", "purwodadi"], lng: 110.9167, lat: -7.0833 },
  { polda: "Jawa Tengah", polres: "Temanggung", aliases: ["temanggung"], lng: 110.1748, lat: -7.3156 },
  { polda: "Jawa Tengah", polres: "Wonosobo", aliases: ["wonosobo"], lng: 109.9001, lat: -7.3632 },
  { polda: "Yogyakarta", polres: "Sleman", aliases: ["sleman"], lng: 110.3556, lat: -7.7160 },
  { polda: "Yogyakarta", polres: "Bantul", aliases: ["bantul"], lng: 110.3289, lat: -7.8881 },
  { polda: "Yogyakarta", polres: "Kulon Progo", aliases: ["kulon progo", "kulonprogo"], lng: 110.1650, lat: -7.8267 },
  { polda: "Yogyakarta", polres: "Gunungkidul", aliases: ["gunungkidul", "gunung kidul"], lng: 110.6025, lat: -7.9667 },
  { polda: "Jawa Timur", polres: "Sidoarjo", aliases: ["sidoarjo"], lng: 112.7183, lat: -7.4478 },
  { polda: "Jawa Timur", polres: "Gresik", aliases: ["gresik"], lng: 112.6561, lat: -7.1566 },
  { polda: "Jawa Timur", polres: "Lamongan", aliases: ["lamongan"], lng: 112.4167, lat: -7.1167 },
  { polda: "Jawa Timur", polres: "Tuban", aliases: ["tuban"], lng: 112.0649, lat: -6.8976 },
  { polda: "Jawa Timur", polres: "Bojonegoro", aliases: ["bojonegoro"], lng: 111.8817, lat: -7.1502 },
  { polda: "Jawa Timur", polres: "Jombang", aliases: ["jombang"], lng: 112.2333, lat: -7.5459 },
  { polda: "Jawa Timur", polres: "Nganjuk", aliases: ["nganjuk"], lng: 111.9011, lat: -7.6051 },
  { polda: "Jawa Timur", polres: "Ngawi", aliases: ["ngawi"], lng: 111.4444, lat: -7.4038 },
  { polda: "Jawa Timur", polres: "Magetan", aliases: ["magetan"], lng: 111.3267, lat: -7.6494 },
  { polda: "Jawa Timur", polres: "Ponorogo", aliases: ["ponorogo"], lng: 111.4620, lat: -7.8686 },
  { polda: "Jawa Timur", polres: "Tulungagung", aliases: ["tulungagung"], lng: 111.9025, lat: -8.0657 },
  { polda: "Jawa Timur", polres: "Trenggalek", aliases: ["trenggalek"], lng: 111.7069, lat: -8.0500 },
  { polda: "Jawa Timur", polres: "Lumajang", aliases: ["lumajang"], lng: 113.2248, lat: -8.1335 },
  { polda: "Jawa Timur", polres: "Jember", aliases: ["jember"], lng: 113.7031, lat: -8.1724 },
  { polda: "Jawa Timur", polres: "Banyuwangi", aliases: ["banyuwangi", "ketapang"], lng: 114.2800, lat: -8.2200 },
  { polda: "Jawa Timur", polres: "Bondowoso", aliases: ["bondowoso"], lng: 113.8214, lat: -7.9135 },
  { polda: "Jawa Timur", polres: "Situbondo", aliases: ["situbondo"], lng: 114.0098, lat: -7.7063 },
  { polda: "Jawa Timur", polres: "Bangkalan", aliases: ["bangkalan", "suramadu", "madura"], lng: 112.7650, lat: -7.0550 },
  { polda: "Jawa Timur", polres: "Pamekasan", aliases: ["pamekasan"], lng: 113.4746, lat: -7.1568 },
  { polda: "Jawa Timur", polres: "Sumenep", aliases: ["sumenep"], lng: 113.8602, lat: -7.0083 },
  { polda: "Jawa Timur", polres: "Sampang", aliases: ["sampang"], lng: 113.2394, lat: -7.1872 },
  { polda: "Jawa Timur", polres: "Mojokerto", aliases: ["mojokerto", "dlanggu"], lng: 112.4338, lat: -7.4664 },
  { polda: "Bali", polres: "Badung", aliases: ["badung", "kuta", "canggu", "nusa dua"], lng: 115.1749, lat: -8.5819 },
  { polda: "Bali", polres: "Gianyar", aliases: ["gianyar", "ubud"], lng: 115.3255, lat: -8.5441 },
  { polda: "Bali", polres: "Tabanan", aliases: ["tabanan"], lng: 115.1252, lat: -8.5413 },
  { polda: "Bali", polres: "Buleleng", aliases: ["buleleng", "singaraja"], lng: 115.0882, lat: -8.1400 },
  { polda: "Bali", polres: "Jembrana", aliases: ["jembrana", "gilimanuk", "pekutatan"], lng: 114.6600, lat: -8.3300 },
  { polda: "Riau", polres: "Siak", aliases: ["siak", "perawang"], lng: 101.6095, lat: 0.7850 },
  { polda: "Riau", polres: "Kampar", aliases: ["kampar", "bangkinang"], lng: 101.0250, lat: 0.3367 },
  { polda: "Riau", polres: "Bengkalis", aliases: ["bengkalis", "duri"], lng: 102.1167, lat: 1.4833 },
  { polda: "Riau", polres: "Pelalawan", aliases: ["pelalawan"], lng: 101.8569, lat: 0.4028 },
  { polda: "Sumatera Utara", polres: "Deli Serdang", aliases: ["deli serdang", "kualanamu"], lng: 98.8764, lat: 3.5500 },
  { polda: "Sumatera Utara", polres: "Labuhanbatu", aliases: ["labuhanbatu", "labuhan batu", "rantauprapat", "rantau prapat", "labuhanbatu utara", "labuhanbatu selatan", "labura", "labusel"], lng: 99.8300, lat: 2.1000 },
  { polda: "Sumatera Utara", polres: "Karo", aliases: ["kabupaten karo", "tanah karo", "kabanjahe", "berastagi"], lng: 98.4900, lat: 3.1000 },
  { polda: "Sumatera Utara", polres: "Serdang Bedagai", aliases: ["serdang bedagai", "sergai", "sei rampah"], lng: 99.1300, lat: 3.4700 },
  { polda: "Sumatera Utara", polres: "Batu Bara", aliases: ["batu bara", "batubara", "lima puluh"], lng: 99.5300, lat: 3.2100 },
  { polda: "Sumatera Utara", polres: "Mandailing Natal", aliases: ["mandailing natal", "madina", "panyabungan"], lng: 99.5600, lat: 0.8500 },
  { polda: "Sumatera Utara", polres: "Tapanuli Selatan", aliases: ["tapanuli selatan", "tapsel", "padangsidimpuan"], lng: 99.2700, lat: 1.3800 },
  { polda: "Sumatera Utara", polres: "Tapanuli Utara", aliases: ["tapanuli utara", "taput", "tarutung"], lng: 98.9700, lat: 2.0200 },
  { polda: "Sumatera Utara", polres: "Nias", aliases: ["pulau nias", "gunungsitoli", "nias"], lng: 97.6200, lat: 1.2800 },
  { polda: "Sumatera Utara", polres: "Toba", aliases: ["kabupaten toba", "toba", "balige"], lng: 99.0644, lat: 2.3333 },
  { polda: "Sumatera Utara", polres: "Simalungun", aliases: ["simalungun", "parapat"], lng: 98.9380, lat: 2.9500 },
  { polda: "Sumatera Utara", polres: "Langkat", aliases: ["langkat", "stabat"], lng: 98.4500, lat: 3.7500 },
  { polda: "Sumatera Utara", polres: "Asahan", aliases: ["asahan", "kisaran"], lng: 99.6158, lat: 2.9845 },
  { polda: "Sumatera Barat", polres: "Agam", aliases: ["kabupaten agam", "lubuk basung"], lng: 100.0300, lat: -0.3200 },
  { polda: "Sumatera Barat", polres: "Tanah Datar", aliases: ["tanah datar", "batusangkar"], lng: 100.5900, lat: -0.4500 },
  { polda: "Sumatera Barat", polres: "Pesisir Selatan", aliases: ["pesisir selatan", "painan"], lng: 100.5700, lat: -1.3500 },
  { polda: "Riau", polres: "Indragiri Hulu", aliases: ["indragiri hulu", "inhu", "rengat"], lng: 102.5500, lat: -0.3800 },
  { polda: "Riau", polres: "Indragiri Hilir", aliases: ["indragiri hilir", "inhil", "tembilahan"], lng: 103.1600, lat: -0.3200 },
  { polda: "Riau", polres: "Rokan Hulu", aliases: ["rokan hulu", "rohul", "pasir pengaraian"], lng: 100.3100, lat: 0.8500 },
  { polda: "Riau", polres: "Rokan Hilir", aliases: ["rokan hilir", "rohil", "bagansiapiapi"], lng: 100.8100, lat: 2.1600 },
  { polda: "Sumatera Selatan", polres: "Banyuasin", aliases: ["banyuasin", "pangkalan balai"], lng: 104.3800, lat: -2.8800 },
  { polda: "Sumatera Selatan", polres: "Musi Banyuasin", aliases: ["musi banyuasin", "muba", "sekayu"], lng: 103.8400, lat: -2.8900 },
  { polda: "Sumatera Selatan", polres: "Ogan Komering Ilir", aliases: ["ogan komering ilir", "kayuagung"], lng: 104.8400, lat: -3.3900 },
  { polda: "Sumatera Selatan", polres: "Muara Enim", aliases: ["muara enim"], lng: 103.7800, lat: -3.6500 },
  { polda: "Sumatera Selatan", polres: "Lahat", aliases: ["kabupaten lahat", "lahat"], lng: 103.5400, lat: -3.7900 },
  { polda: "Lampung", polres: "Lampung Selatan", aliases: ["lampung selatan", "bakauheni", "kalianda"], lng: 105.5900, lat: -5.7300 },
  { polda: "Lampung", polres: "Lampung Tengah", aliases: ["lampung tengah", "gunung sugih"], lng: 105.2200, lat: -4.9700 },
  { polda: "Lampung", polres: "Lampung Timur", aliases: ["lampung timur", "sukadana"], lng: 105.5500, lat: -5.0700 },
  { polda: "Lampung", polres: "Lampung Utara", aliases: ["lampung utara", "kotabumi"], lng: 104.8800, lat: -4.8200 },
  { polda: "Banten", polres: "Pandeglang", aliases: ["pandeglang"], lng: 106.1000, lat: -6.3100 },
  { polda: "Banten", polres: "Lebak", aliases: ["lebak", "rangkasbitung"], lng: 106.2500, lat: -6.3600 },
  { polda: "Kalimantan Barat", polres: "Kubu Raya", aliases: ["kubu raya"], lng: 109.4000, lat: -0.1500 },
  { polda: "Kalimantan Barat", polres: "Ketapang", aliases: ["kabupaten ketapang"], lng: 109.9800, lat: -1.8300 },
  { polda: "Kalimantan Barat", polres: "Sambas", aliases: ["sambas"], lng: 109.3000, lat: 1.3600 },
  { polda: "Kalimantan Barat", polres: "Sintang", aliases: ["sintang"], lng: 111.4900, lat: 0.0700 },
  { polda: "Kalimantan Tengah", polres: "Kotawaringin Timur", aliases: ["kotawaringin timur", "sampit"], lng: 112.9500, lat: -2.5300 },
  { polda: "Kalimantan Tengah", polres: "Kotawaringin Barat", aliases: ["kotawaringin barat", "pangkalan bun"], lng: 111.6200, lat: -2.6800 },
  { polda: "Kalimantan Timur", polres: "Kutai Timur", aliases: ["kutai timur", "sangatta"], lng: 117.5300, lat: 0.5000 },
  { polda: "Kalimantan Timur", polres: "Berau", aliases: ["berau", "tanjung redeb"], lng: 117.4900, lat: 2.1500 },
  { polda: "Nusa Tenggara Barat", polres: "Lombok Barat", aliases: ["lombok barat", "gerung"], lng: 116.1200, lat: -8.6800 },
  { polda: "Nusa Tenggara Barat", polres: "Lombok Tengah", aliases: ["lombok tengah", "praya", "mandalika"], lng: 116.2700, lat: -8.7000 },
  { polda: "Nusa Tenggara Barat", polres: "Lombok Timur", aliases: ["lombok timur", "selong"], lng: 116.5300, lat: -8.6500 },
  { polda: "Nusa Tenggara Timur", polres: "Manggarai Barat", aliases: ["manggarai barat", "labuan bajo"], lng: 119.8800, lat: -8.4900 },
  { polda: "Nusa Tenggara Timur", polres: "Sikka", aliases: ["sikka", "maumere"], lng: 122.2100, lat: -8.6200 },
  { polda: "Papua", polres: "Biak Numfor", aliases: ["biak numfor", "biak"], lng: 136.0800, lat: -1.1700 },
  { polda: "Sulawesi Selatan", polres: "Takalar", aliases: ["takalar", "polrestakalar", "satlantaspolrestakalar"], lng: 119.4424, lat: -5.4244 },
  { polda: "Sulawesi Selatan", polres: "Gowa", aliases: ["gowa", "sungguminasa"], lng: 119.4550, lat: -5.2072 },
  { polda: "Sulawesi Selatan", polres: "Maros", aliases: ["maros"], lng: 119.5720, lat: -5.0056 },
  { polda: "Sulawesi Selatan", polres: "Bone", aliases: ["bone", "watampone"], lng: 120.3279, lat: -4.5386 },
  { polda: "Sulawesi Selatan", polres: "Bulukumba", aliases: ["bulukumba"], lng: 120.1913, lat: -5.5544 },
  { polda: "Sulawesi Utara", polres: "Kepulauan Sitaro", aliases: ["kepulauan sitaro", "sitaro", "makalehi", "siau"], lng: 124.8800, lat: 1.4600 },
  { polda: "Sulawesi Utara", polres: "Minahasa", aliases: ["minahasa", "tondano"], lng: 124.9114, lat: 1.3046 },
  { polda: "Sulawesi Tenggara", polres: "Konawe", aliases: ["konawe"], lng: 122.0544, lat: -3.8542 },
  { polda: "Sulawesi Tengah", polres: "Morowali", aliases: ["morowali"], lng: 121.9647, lat: -2.5489 },
  { polda: "Sulawesi Tengah", polres: "Poso", aliases: ["poso"], lng: 120.7536, lat: -1.3959 },
  { polda: "Kalimantan Timur", polres: "Kutai Kartanegara", aliases: ["kutai kartanegara", "kukar", "tenggarong"], lng: 116.9814, lat: -0.4402 },
  { polda: "Kalimantan Timur", polres: "Penajam Paser Utara", aliases: ["penajam", "ikn", "nusantara"], lng: 116.7167, lat: -1.2500 },
  { polda: "Kalimantan Selatan", polres: "Banjar", aliases: ["martapura", "kabupaten banjar"], lng: 114.8489, lat: -3.4106 },
  { polda: "Papua Tengah", polres: "Nabire", aliases: ["nabire"], lng: 135.5300, lat: -3.3950 },
  { polda: "Papua Tengah", polres: "Mimika", aliases: ["mimika", "timika"], lng: 136.8895, lat: -4.5468 },
  { polda: "Papua Pegunungan", polres: "Jayawijaya", aliases: ["jayawijaya", "wamena"], lng: 138.9436, lat: -4.0981 },
  { polda: "Papua Selatan", polres: "Merauke", aliases: ["merauke"], lng: 140.4018, lat: -8.4932 }
];

let geoIndex = null;
let cache = {
  payload: null,
  expiresAt: 0,
  inFlight: null
};

function getConfig() {
  const baseUrl = String(process.env.LSE_API_BASE_URL || DEFAULT_BASE_URL).trim().replace(/\/+$/, "");
  const webUrl = String(process.env.LSE_WEB_URL || baseUrl.replace(/\/api\/v1$/i, "")).trim().replace(/\/+$/, "");
  const apiKey = String(process.env.LSE_API_KEY || "").trim();
  const ssoSecret = String(process.env.LSE_SSO_SECRET || "").trim();
  const projectId = String(process.env.LSE_PROJECT_ID || DEFAULT_PROJECT_ID).trim();
  const ttlMs = Math.max(15000, Number(process.env.LSE_CACHE_TTL_MS || DEFAULT_TTL_MS) || DEFAULT_TTL_MS);
  return { baseUrl, webUrl, apiKey, ssoSecret, projectId, ttlMs };
}

function geometryCentroid(geom) {
  if (!geom || !geom.coordinates) return null;
  let minLng = Infinity;
  let maxLng = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  const walk = (coords) => {
    if (!Array.isArray(coords) || !coords.length) return;
    if (typeof coords[0] === "number" && typeof coords[1] === "number") {
      if (coords[0] < minLng) minLng = coords[0];
      if (coords[0] > maxLng) maxLng = coords[0];
      if (coords[1] < minLat) minLat = coords[1];
      if (coords[1] > maxLat) maxLat = coords[1];
      return;
    }
    coords.forEach(walk);
  };
  walk(geom.coordinates);
  if (!Number.isFinite(minLng) || !Number.isFinite(minLat)) return null;
  return {
    lng: Number(((minLng + maxLng) / 2).toFixed(5)),
    lat: Number(((minLat + maxLat) / 2).toFixed(5)),
    bbox: [minLng, minLat, maxLng, maxLat]
  };
}

function pointInRing(lng, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    const intersect = ((yi > lat) !== (yj > lat))
      && (lng < ((xj - xi) * (lat - yi)) / ((yj - yi) || 1e-12) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function pointInGeometry(lng, lat, geom) {
  if (!geom || !geom.coordinates) return false;
  if (geom.type === "Polygon") {
    return pointInRing(lng, lat, geom.coordinates[0] || []);
  }
  if (geom.type === "MultiPolygon") {
    return geom.coordinates.some((poly) => pointInRing(lng, lat, (poly && poly[0]) || []));
  }
  return false;
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildGeoIndex() {
  if (geoIndex) return geoIndex;

  const provCoords = new Map();
  const provFeatures = [];
  const provPath = path.join(__dirname, "..", "public", "img", "sample", "indonesia-simplified.json");
  if (fs.existsSync(provPath)) {
    try {
      const geo = JSON.parse(fs.readFileSync(provPath, "utf8"));
      (geo.features || []).forEach((f) => {
        const name = f && f.properties && f.properties.name;
        const c = geometryCentroid(f && f.geometry);
        if (name && c) {
          const safeLand = PROVINCE_LAND_COORDS[name] || { lng: c.lng, lat: c.lat };
          provCoords.set(name, safeLand);
          provFeatures.push({ name, geom: f.geometry, centroid: c });
        }
      });
    } catch (_) {
      /* ignore */
    }
  }

  const findParentPolda = (lng, lat, polresName) => {
    const metro = new Set(["Jakarta Pusat", "Jakarta Utara", "Jakarta Barat", "Jakarta Selatan", "Jakarta Timur", "Kepulauan Seribu", "Depok", "Tangerang", "Tangerang Selatan", "Bekasi"]);
    if (metro.has(polresName)) return "Jakarta Raya";
    for (let i = 0; i < provFeatures.length; i += 1) {
      const pf = provFeatures[i];
      const b = pf.centroid.bbox;
      if (lng >= b[0] && lng <= b[2] && lat >= b[1] && lat <= b[3] && pointInGeometry(lng, lat, pf.geom)) {
        return pf.name;
      }
    }
    // Nearest province centroid fallback
    let best = "";
    let bestDist = Infinity;
    provFeatures.forEach((pf) => {
      const d = (pf.centroid.lng - lng) ** 2 + (pf.centroid.lat - lat) ** 2;
      if (d < bestDist) {
        bestDist = d;
        best = pf.name;
      }
    });
    return best;
  };

  // Build polres lookup list: [{ polda, polres, aliasNorm, lng, lat }]
  const polresEntries = [];
  const seenPolresAlias = new Set();
  const addPolresAlias = (polda, polres, alias, lng, lat) => {
    const norm = normalizeText(alias);
    if (!norm || norm.length < 3) return;
    const key = norm + "|" + polres;
    if (seenPolresAlias.has(key)) return;
    seenPolresAlias.add(key);
    polresEntries.push({ polda, polres, aliasNorm: norm, lng, lat });
  };

  EXTRA_PLACES.forEach((entry) => {
    entry.aliases.forEach((a) => addPolresAlias(entry.polda, entry.polres, a, entry.lng, entry.lat));
    addPolresAlias(entry.polda, entry.polres, entry.polres, entry.lng, entry.lat);
  });

  const polresPath = path.join(__dirname, "..", "public", "img", "sample", "indonesia-polres.json");
  if (fs.existsSync(polresPath)) {
    try {
      const geo = JSON.parse(fs.readFileSync(polresPath, "utf8"));
      (geo.features || []).forEach((f) => {
        const polres = f && f.properties && f.properties.polres;
        const adm2 = f && f.properties && f.properties.adm2;
        const c = geometryCentroid(f && f.geometry);
        if (!polres || !c) return;
        const polda = findParentPolda(c.lng, c.lat, polres);
        if (!polda) return;
        addPolresAlias(polda, polres, polres, c.lng, c.lat);
        if (adm2) {
          addPolresAlias(polda, polres, adm2, c.lng, c.lat);
          const stripped = String(adm2).replace(/^(kota|kabupaten|kab\.?)\s+/i, "").trim();
          if (stripped) addPolresAlias(polda, polres, stripped, c.lng, c.lat);
        }
      });
    } catch (_) {
      /* ignore */
    }
  }

  // Sort longest alias first so specific names ("jakarta barat", "papua tengah") match before generic ones
  polresEntries.sort((a, b) => b.aliasNorm.length - a.aliasNorm.length);

  const poldaEntries = [];
  POLDA_ALIASES.forEach(([canonical, aliases]) => {
    const coord = provCoords.get(canonical);
    if (!coord) return;
    aliases.forEach((a) => {
      const norm = normalizeText(a);
      if (norm) poldaEntries.push({ polda: canonical, aliasNorm: norm, lng: coord.lng, lat: coord.lat });
    });
  });
  poldaEntries.sort((a, b) => b.aliasNorm.length - a.aliasNorm.length);

  geoIndex = { provCoords, provFeatures, polresEntries, poldaEntries };
  return geoIndex;
}

function isOnIndonesiaLand(idx, lng, lat) {
  if (!idx || !Array.isArray(idx.provFeatures)) return true;
  for (let i = 0; i < idx.provFeatures.length; i += 1) {
    const pf = idx.provFeatures[i];
    const b = pf.centroid && pf.centroid.bbox;
    if (b && (lng < b[0] || lng > b[2] || lat < b[1] || lat > b[3])) continue;
    if (pointInGeometry(lng, lat, pf.geom)) return true;
  }
  return false;
}

function snapCoordToLand(idx, baseLng, baseLat, jitter, poldaName) {
  const jLng = Number((baseLng + jitter.dLng).toFixed(5));
  const jLat = Number((baseLat + jitter.dLat).toFixed(5));
  if (isOnIndonesiaLand(idx, jLng, jLat)) return { lng: jLng, lat: jLat };
  if (isOnIndonesiaLand(idx, baseLng, baseLat)) return { lng: Number(baseLng.toFixed(5)), lat: Number(baseLat.toFixed(5)) };

  // Nudge gently in 8 compass directions (0.04°..0.12°) to pull coastal points safely inland
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  for (const step of [0.04, 0.08, 0.14]) {
    for (let i = 0; i < dirs.length; i += 1) {
      const cLng = Number((baseLng + dirs[i][0] * step).toFixed(5));
      const cLat = Number((baseLat + dirs[i][1] * step).toFixed(5));
      if (isOnIndonesiaLand(idx, cLng, cLat)) return { lng: cLng, lat: cLat };
    }
  }

  // Fallback to verified inland province capital
  const cap = PROVINCE_LAND_COORDS[poldaName] || (idx.provCoords && idx.provCoords.get(poldaName));
  if (cap) {
    const cLng = Number((cap.lng + jitter.dLng * 0.4).toFixed(5));
    const cLat = Number((cap.lat + jitter.dLat * 0.4).toFixed(5));
    if (isOnIndonesiaLand(idx, cLng, cLat)) return { lng: cLng, lat: cLat };
    return { lng: Number(cap.lng.toFixed(5)), lat: Number(cap.lat.toFixed(5)) };
  }
  return { lng: Number(baseLng.toFixed(5)), lat: Number(baseLat.toFixed(5)) };
}

function hasWholePhrase(haystackPadded, phraseNorm) {
  return haystackPadded.includes(" " + phraseNorm + " ");
}

function deterministicJitter(idStr, scale) {
  let h = 2166136261;
  const s = String(idStr || "");
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const a = ((h >>> 0) % 1000) / 1000 - 0.5;
  const b = (((h * 2654435761) >>> 0) % 1000) / 1000 - 0.5;
  return { dLng: a * scale, dLat: b * scale };
}

function poldaDisplayLabel(polda) {
  if (!polda) return "";
  return polda === "Jakarta Raya" ? "Polda Metro Jaya" : "Polda " + polda;
}

function stripLeadingDateline(text) {
  return String(text || "")
    // Strip inline related-article promos ("Baca juga: ...") and photo agency credits ("ANTARA FOTO/Rivan Awal Lingga")
    .replace(/^\s*(?:baca\s+juga|lihat\s+juga|simak\s+juga|berita\s+terkait)\s*[:\-–—].*$/gim, "")
    .replace(/\b(?:ANTARA\s+FOTO|FOTO\s+ANTARA|KOMPAS\.COM|DETIK\.COM)\s*\/\s*[A-Za-z][A-Za-z.\-']*(?:\s+[A-Za-z][A-Za-z.\-']*){0,4}/gi, "")
    // Strip Indonesian news agency datelines e.g. "MEDAN (Waspada.id): ", "JAKARTA, KOMPAS.com - ", "SURABAYA - "
    .replace(/^\s*[A-Z][A-Z\s.,-]{2,28}\s*\([^)]{2,48}\)\s*[:–—-]\s*/, "")
    .replace(/^\s*[A-Z][A-Z\s]{2,24}\s*,\s*[A-Za-z0-9._-]{2,32}\s*[:–—-]\s*/, "")
    .replace(/^\s*[A-Z][A-Z\s]{2,20}\s*[–—-]\s*/, "");
}

function matchGeoInText(idx, rawText, jitter) {
  const norm = " " + normalizeText(rawText) + " ";
  if (norm.trim().length < 3) return null;

  for (let i = 0; i < idx.polresEntries.length; i += 1) {
    const entry = idx.polresEntries[i];
    if (hasWholePhrase(norm, entry.aliasNorm)) {
      const safe = snapCoordToLand(idx, entry.lng, entry.lat, jitter, entry.polda);
      return {
        polda: entry.polda,
        poldaLabel: poldaDisplayLabel(entry.polda),
        polres: entry.polres,
        locationLabel: entry.polres + " · " + entry.polda,
        lng: safe.lng,
        lat: safe.lat
      };
    }
  }

  for (let i = 0; i < idx.poldaEntries.length; i += 1) {
    const entry = idx.poldaEntries[i];
    if (hasWholePhrase(norm, entry.aliasNorm)) {
      const safe = snapCoordToLand(idx, entry.lng, entry.lat, { dLng: jitter.dLng * 1.4, dLat: jitter.dLat * 1.4 }, entry.polda);
      return {
        polda: entry.polda,
        poldaLabel: poldaDisplayLabel(entry.polda),
        polres: "",
        locationLabel: poldaDisplayLabel(entry.polda),
        lng: safe.lng,
        lat: safe.lat
      };
    }
  }
  return null;
}

function resolveMentionGeo(mention) {
  const idx = buildGeoIndex();
  const jitter = deterministicJitter(mention && mention.id, 0.025);

  // Tier 1: Title (headline almost always names the actual event location, not the publisher city)
  if (mention && mention.title) {
    const hit = matchGeoInText(idx, mention.title, jitter);
    if (hit) return hit;
  }

  // Tier 2: Structured LSE geo fields
  const structured = [];
  if (mention && mention.primary_regency_name) structured.push(mention.primary_regency_name);
  if (mention && mention.event_location) structured.push(mention.event_location);
  if (mention && mention.primary_province_name) structured.push(mention.primary_province_name);
  if (Array.isArray(mention && mention.mentioned_locations)) {
    mention.mentioned_locations.forEach((loc) => {
      if (typeof loc === "string") structured.push(loc);
      else if (loc && loc.name) structured.push(loc.name);
    });
  }
  if (structured.length) {
    const hit = matchGeoInText(idx, structured.join(" "), jitter);
    if (hit) return hit;
  }

  // Tier 3: Source / Author name (e.g. "YouTube (Polres Kepulauan Sitaro)", "YouTube (Polres Jakbar)")
  const sourceParts = [mention && mention.source_name, mention && mention.author_name].filter(Boolean);
  if (sourceParts.length) {
    const hit = matchGeoInText(idx, sourceParts.join(" "), jitter);
    if (hit) return hit;
  }

  // Tier 4: Excerpt with leading publisher dateline stripped (e.g. removes "MEDAN (Waspada.id):")
  if (mention && mention.content_excerpt) {
    const cleanedExcerpt = stripLeadingDateline(mention.content_excerpt);
    const hit = matchGeoInText(idx, cleanedExcerpt, jitter);
    if (hit) return hit;
  }

  // Tier 5: Publisher location last resort
  if (mention && mention.publisher_location) {
    const hit = matchGeoInText(idx, mention.publisher_location, jitter);
    if (hit) return hit;
  }

  return {
    polda: "",
    poldaLabel: "Nasional",
    polres: "",
    locationLabel: "Nasional",
    lng: null,
    lat: null
  };
}

function slugifyKeyword(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "lainnya";
}

function titleCaseKeyword(value) {
  const raw = String(value || "").trim();
  if (!raw) return "Lainnya";
  return raw
    .split(/\s+/)
    .map((word) => {
      const lower = word.toLowerCase();
      if (lower === "polcil" || lower === "etle" || lower === "odol" || lower === "irsms") {
        return lower.toUpperCase();
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function toneForKeyword(keywordSlug, idx) {
  if (keywordSlug === "kecelakaan" || keywordSlug === "kerusuhan" || keywordSlug === "kemacetan") return "kampanye";
  if (keywordSlug.includes("school") || keywordSlug.includes("edukasi") || keywordSlug.includes("sahabat-anak") || keywordSlug.includes("polcil") || keywordSlug.includes("penerangan") || keywordSlug.includes("dikmaslantas")) return "edukasi";
  if (keywordSlug.includes("safety") || keywordSlug.includes("tertib") || keywordSlug.includes("polantas")) return "zero";
  return TONE_CYCLE[idx % TONE_CYCLE.length];
}

function formatDate(isoString, lang) {
  if (!isoString) return "";
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return "";
  const months = lang === "en" ? MONTHS_EN : MONTHS_ID;
  const day = String(dt.getDate()).padStart(2, "0");
  return day + " " + months[dt.getMonth()] + " " + dt.getFullYear();
}

function parseYearMonth(isoString) {
  if (!isoString) return { year: null, month: null };
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return { year: null, month: null };
  return { year: dt.getFullYear(), month: dt.getMonth() + 1 };
}

function cleanText(value, maxLen) {
  const normalized = String(value || "")
    .replace(/\s+/g, " ")
    .trim();
  if (!maxLen || normalized.length <= maxLen) return normalized;
  return normalized.slice(0, maxLen - 1).trimEnd() + "…";
}

function sentimentCopy(sentiment) {
  const upper = String(sentiment || "NEUTRAL").toUpperCase();
  if (upper === "POSITIVE") return { id: "Positif", en: "Positive" };
  if (upper === "NEGATIVE") return { id: "Negatif", en: "Negative" };
  return { id: "Netral", en: "Neutral" };
}

function sanitizeImageUrl(url) {
  const raw = String(url || "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw) || raw.startsWith("/")) return raw;
  return "";
}

async function fetchJson(url, apiKey) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "X-API-Key": apiKey
      },
      signal: controller.signal
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error("LSE HTTP " + res.status + (body ? ": " + body.slice(0, 160) : ""));
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function extractMatchedKeywords(mention, projectId) {
  const matches = Array.isArray(mention && mention.project_matches) ? mention.project_matches : [];
  const exact = matches.find((pm) => pm && pm.project_id === projectId);
  const chosen = exact || matches[0];
  const list = chosen && Array.isArray(chosen.matched_keywords) ? chosen.matched_keywords : [];
  const seen = new Set();
  const out = [];
  list.forEach((kw) => {
    const clean = String(kw || "").trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(clean);
  });
  return out;
}

function mapMentionToItem(mention, projectId, keywordToneMap) {
  const platformKey = String(mention && mention.source_platform || "WEBSITE").toUpperCase();
  const platform = PLATFORM_META[platformKey] || PLATFORM_META.WEBSITE;
  const matchedKeywords = extractMatchedKeywords(mention, projectId);
  const primaryKeyword = matchedKeywords[0] || "umum";
  const primarySlug = slugifyKeyword(primaryKeyword);
  const primaryLabel = titleCaseKeyword(primaryKeyword);
  const catSlugs = matchedKeywords.length ? matchedKeywords.map(slugifyKeyword) : [primarySlug];
  const tone = keywordToneMap.get(primarySlug) || toneForKeyword(primarySlug, 0);

  const sourceImage = sanitizeImageUrl(mention && mention.image_url)
    || (Array.isArray(mention && mention.media_urls) ? sanitizeImageUrl(mention.media_urls[0]) : "");
  const photo = sourceImage || FALLBACK_IMAGE;

  const sourceName = cleanText(mention && (mention.source_name || mention.author_name || platform.label), 64) || platform.label;
  const rawTitle = cleanText(mention && mention.title, 220);
  const rawExcerpt = cleanText(mention && (mention.content_excerpt || mention.content_text), 380);
  const title = rawTitle || cleanText(rawExcerpt, 120) || "Update Berita ARSY";
  const summary = rawExcerpt || rawTitle || "Informasi pemantauan media dari sistem Social Listening Engine (LSE).";
  const publishedAt = (mention && (mention.published_at || mention.collected_at)) || "";
  const dateId = formatDate(publishedAt, "id") || "Terbaru";
  const dateEn = formatDate(publishedAt, "en") || "Latest";
  const ym = parseYearMonth(publishedAt);
  const geo = resolveMentionGeo(mention);
  const sentiment = String((mention && (mention.effective_sentiment || mention.sentiment_label)) || "NEUTRAL").toUpperCase();
  const sentCopy = sentimentCopy(sentiment);
  const url = String((mention && mention.canonical_url) || "").trim();

  return {
    id: String(mention.id),
    cat: primarySlug,
    cats: catSlugs,
    keywords: matchedKeywords.map(titleCaseKeyword),
    catLabel: primaryLabel,
    chip: primaryLabel,
    badgeLabel: platform.short,
    badgeTone: tone,
    date: dateId,
    publishedAt,
    year: ym.year,
    month: ym.month,
    polda: geo.polda,
    poldaLabel: geo.poldaLabel,
    polres: geo.polres,
    locationLabel: geo.locationLabel,
    lat: geo.lat,
    lng: geo.lng,
    photo,
    hasSourceImage: Boolean(sourceImage),
    fallbackPhoto: FALLBACK_IMAGE,
    isVideo: platform.isVideo,
    icon: platform.icon,
    format: sourceName,
    fmtIcon: platform.fmtIcon,
    tag: sentCopy.id,
    sentiment,
    title,
    summary,
    ref: "LSE · " + sourceName,
    url,
    platform: platformKey,
    en: {
      catLabel: primaryLabel,
      chip: primaryLabel,
      badgeLabel: platform.short,
      date: dateEn,
      format: sourceName,
      tag: sentCopy.en,
      title,
      summary,
      ref: "LSE · " + sourceName
    }
  };
}

async function fetchLiveLseFeed() {
  const cfg = getConfig();
  if (!cfg.apiKey) {
    throw new Error("LSE_API_KEY belum dikonfigurasi di environment.");
  }

  let project = null;
  try {
    const projectsRes = await fetchJson(cfg.baseUrl + "/projects", cfg.apiKey);
    const projectList = Array.isArray(projectsRes && projectsRes.items) ? projectsRes.items : [];
    project = projectList.find((p) => p && p.id === cfg.projectId) || projectList[0] || null;
  } catch (err) {
    project = null;
  }

  const activeProjectId = (project && project.id) || cfg.projectId;
  const configuredKeywords = Array.isArray(project && project.include_keywords)
    ? project.include_keywords.map((k) => String(k || "").trim()).filter(Boolean)
    : [];

  const rawMentions = [];
  let totalReported = 0;
  for (let page = 0; page < MAX_FETCH_PAGES; page += 1) {
    const offset = page * PAGE_LIMIT;
    const url = cfg.baseUrl
      + "/mentions?project_id=" + encodeURIComponent(activeProjectId)
      + "&limit=" + PAGE_LIMIT
      + "&offset=" + offset;
    const pageData = await fetchJson(url, cfg.apiKey);
    if (page === 0) totalReported = Number(pageData && pageData.total) || 0;
    const rows = Array.isArray(pageData && pageData.items) ? pageData.items : [];
    rawMentions.push(...rows);
    if (rows.length < PAGE_LIMIT || rawMentions.length >= totalReported) break;
  }

  const seenIds = new Set();
  const deduped = [];
  rawMentions.forEach((m) => {
    if (!m || !m.id || seenIds.has(m.id)) return;
    seenIds.add(m.id);
    deduped.push(m);
  });

  deduped.sort((a, b) => {
    const ta = new Date(a.published_at || a.collected_at || 0).getTime() || 0;
    const tb = new Date(b.published_at || b.collected_at || 0).getTime() || 0;
    return tb - ta;
  });

  const keywordCounts = new Map();
  const keywordLabels = new Map();
  configuredKeywords.forEach((kw) => {
    const slug = slugifyKeyword(kw);
    if (!keywordLabels.has(slug)) keywordLabels.set(slug, titleCaseKeyword(kw));
    if (!keywordCounts.has(slug)) keywordCounts.set(slug, 0);
  });

  deduped.forEach((m) => {
    const kws = extractMatchedKeywords(m, activeProjectId);
    kws.forEach((kw) => {
      const slug = slugifyKeyword(kw);
      if (!keywordLabels.has(slug)) keywordLabels.set(slug, titleCaseKeyword(kw));
      keywordCounts.set(slug, (keywordCounts.get(slug) || 0) + 1);
    });
  });

  const sortedKeywordSlugs = Array.from(keywordCounts.keys()).sort((a, b) => {
    const diff = (keywordCounts.get(b) || 0) - (keywordCounts.get(a) || 0);
    if (diff !== 0) return diff;
    return (keywordLabels.get(a) || a).localeCompare(keywordLabels.get(b) || b);
  });

  const keywordToneMap = new Map();
  sortedKeywordSlugs.forEach((slug, idx) => {
    keywordToneMap.set(slug, toneForKeyword(slug, idx));
  });

  const items = deduped.map((m) => mapMentionToItem(m, activeProjectId, keywordToneMap));

  const activeKeywordTabs = sortedKeywordSlugs
    .filter((slug) => (keywordCounts.get(slug) || 0) > 0)
    .map((slug) => ({
      key: slug,
      label: keywordLabels.get(slug) || titleCaseKeyword(slug),
      tickerLabel: keywordLabels.get(slug) || titleCaseKeyword(slug),
      count: keywordCounts.get(slug) || 0,
      tone: keywordToneMap.get(slug) || "info"
    }));

  const tabs = [
    {
      key: "all",
      label: "Terbaru",
      labelEn: "Latest",
      tickerLabel: "Semua",
      tickerLabelEn: "All",
      count: items.length,
      tone: "info"
    },
    ...activeKeywordTabs
  ];

  const geoMappedCount = items.filter((i) => Number.isFinite(i.lat) && Number.isFinite(i.lng)).length;

  return {
    ok: true,
    source: "lse",
    synced_at: new Date().toISOString(),
    project: {
      id: activeProjectId,
      name: (project && project.name) || "Arsy",
      keywords: configuredKeywords
    },
    fallback_image: FALLBACK_IMAGE,
    total_remote: totalReported || items.length,
    total: items.length,
    geo_mapped_count: geoMappedCount,
    tabs,
    items
  };
}

async function getLseBerita(options) {
  const opts = options || {};
  const cfg = getConfig();
  const now = Date.now();
  const forceRefresh = Boolean(opts.refresh);

  if (!forceRefresh && cache.payload && cache.expiresAt > now) {
    return filterPayload(cache.payload, opts);
  }

  if (!cache.inFlight) {
    cache.inFlight = fetchLiveLseFeed()
      .then((payload) => {
        cache.payload = payload;
        cache.expiresAt = Date.now() + cfg.ttlMs;
        return payload;
      })
      .finally(() => {
        cache.inFlight = null;
      });
  }

  try {
    const fresh = await cache.inFlight;
    return filterPayload(fresh, opts);
  } catch (err) {
    if (cache.payload) {
      return filterPayload(Object.assign({}, cache.payload, { stale: true }), opts);
    }
    throw err;
  }
}

function filterPayload(payload, opts) {
  const keyword = String((opts && opts.keyword) || "").trim().toLowerCase();
  const polda = String((opts && opts.polda) || "").trim();
  const polres = String((opts && opts.polres) || "").trim();
  const year = Number(opts && opts.year) || 0;
  const month = Number(opts && opts.month) || 0;
  const limit = Number(opts && opts.limit) || 0;

  let items = payload.items || [];
  if (year > 0) {
    items = items.filter((row) => row.year === year);
  }
  if (month >= 1 && month <= 12) {
    items = items.filter((row) => row.month === month);
  }
  if (polda && polda.toLowerCase() !== "all") {
    const poldaNorm = normalizeText(polda);
    items = items.filter((row) => normalizeText(row.polda) === poldaNorm);
  }
  if (polres && polres.toLowerCase() !== "all") {
    const polresNorm = normalizeText(polres);
    items = items.filter((row) => normalizeText(row.polres) === polresNorm);
  }
  if (keyword && keyword !== "all") {
    const slug = slugifyKeyword(keyword);
    items = items.filter((row) => row.cat === slug || (Array.isArray(row.cats) && row.cats.includes(slug)));
  }
  if (limit > 0) {
    items = items.slice(0, limit);
  }
  return Object.assign({}, payload, {
    active_keyword: keyword || "all",
    active_filters: {
      year: year || null,
      month: month || null,
      polda: polda || "all",
      polres: polres || "all"
    },
    count: items.length,
    items
  });
}

function mapArsyRoleToLseFixedProjectRole(arsyRole) {
  // Always map to LSE single-project ("polres") scope so user is strictly locked to Proyek Arsy ONLY.
  const norm = String(arsyRole || "").trim().toLowerCase();
  if (norm === "admin" || norm === "superadmin" || norm === "super admin") return "AdminPolres";
  if (norm === "operator") return "Operator";
  // Eksekutif 1 / 2 / 3 / other viewers -> read-only viewer locked to Proyek Arsy
  return "Executive3";
}

async function createLseSsoHandoff(session, returnUrl) {
  const cfg = getConfig();
  if (!cfg.ssoSecret || cfg.ssoSecret.length < 16) {
    const err = new Error("LSE_SSO_SECRET belum dikonfigurasi pada environment ARSY (samakan dengan SI_SM_INTEGRATION_SECRET di server LSE).");
    err.status = 503;
    throw err;
  }
  const email = String((session && session.email) || "").trim().toLowerCase();
  if (!email) {
    const err = new Error("Email pengguna ARSY tidak ditemukan pada sesi aktif.");
    err.status = 400;
    throw err;
  }
  const fullName = String((session && session.name) || email.split("@")[0] || "Pengguna ARSY").trim();
  const username = email.split("@")[0].replace(/[^a-z0-9_]+/gi, "_").slice(0, 60) || "arsy_user";
  const smRole = mapArsyRoleToLseFixedProjectRole(session && session.role);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(cfg.baseUrl + "/integration/sso/handoff", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-SM-SSO-Secret": cfg.ssoSecret
      },
      body: JSON.stringify({
        email,
        full_name: fullName,
        username,
        sm_role: smRole,
        project_id: cfg.projectId,
        return_url: String(returnUrl || "").trim() || undefined,
        integration_id: "arsy-v2"
      }),
      signal: controller.signal
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.detail || data.error || ("Gagal membuat sesi SSO LSE (HTTP " + res.status + ")."));
      err.status = res.status >= 400 && res.status < 600 ? res.status : 502;
      throw err;
    }
    const nonce = String(data.nonce || "").trim();
    const targetNext = "/listening?tab=mentions";
    const handoffUrl = nonce
      ? cfg.webUrl + "/sso/callback?nonce=" + encodeURIComponent(nonce) + "&next=" + encodeURIComponent(targetNext)
      : String(data.handoff_url || "").trim();
    return {
      ok: true,
      handoff_url: handoffUrl,
      project_id: data.project_id || cfg.projectId,
      organization_id: data.organization_id || null,
      mapped_role: data.mapped_role || smRole,
      expires_in_seconds: data.expires_in_seconds || 60
    };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = {
  FALLBACK_IMAGE,
  getLseBerita,
  createLseSsoHandoff
};
