async function muatKontenWebsite() {
  const apiUrl = window.STUDIO_CONFIG && window.STUDIO_CONFIG.API_URL;
  const kotakError = document.getElementById('status-error');

  if (!apiUrl) {
    kotakError.hidden = false;
    return;
  }

  try {
    const pemisah = apiUrl.includes('?') ? '&' : '?';
    const response = await fetch(`${apiUrl}${pemisah}t=${Date.now()}`, {
      cache: 'no-store',
      headers: {
        'ngrok-skip-browser-warning': 'true'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    terapkanWarna(data.warna);
    isiTeksHalaman(data);
    renderDaftarJasa(data.jasa || []);
    renderGaleri(data.galeri || []);
  } catch (err) {
    console.error('Gagal memuat konten:', err);
    kotakError.hidden = false;
  }
}

function terapkanWarna(warna) {
  if (!warna) return;
  const root = document.documentElement.style;
  if (warna.primer) root.setProperty('--warna-primer', warna.primer);
  if (warna.sekunder) root.setProperty('--warna-sekunder', warna.sekunder);
  if (warna.latar) root.setProperty('--warna-latar', warna.latar);
  if (warna.teks) root.setProperty('--warna-teks', warna.teks);
}

function isiTeksHalaman(data) {
  const umum = data.umum || {};
  const hero = data.hero || {};
  const bagianJasa = data.bagian_jasa || {};
  const bagianGaleri = data.bagian_galeri || {};
  const kontak = data.kontak || {};

  document.title = umum.nama_studio || 'Portofolio Studio';
  setText('nav-nama-studio', umum.nama_studio);
  setText('footer-teks', umum.footer_teks);

  setText('hero-badge', hero.badge);
  setText('hero-judul', hero.judul);
  setText('hero-subjudul', hero.subjudul);
  setText('hero-tombol', hero.tombol);

  setText('jasa-judul', bagianJasa.judul);
  setText('jasa-subjudul', bagianJasa.subjudul);
  setText('galeri-judul', bagianGaleri.judul);
  setText('galeri-subjudul', bagianGaleri.subjudul);

  setText('kontak-judul', kontak.judul);
  setText('kontak-subjudul', kontak.subjudul);
  setText('kontak-alamat', kontak.alamat);

  const emailEl = document.getElementById('kontak-email');
  if (emailEl && kontak.email) {
    emailEl.textContent = kontak.email;
    emailEl.href = `mailto:${kontak.email}`;
  }

  const waNomor = (kontak.whatsapp || '').replace(/[^0-9]/g, '');
  setText('kontak-whatsapp', kontak.whatsapp ? `+${waNomor}` : '-');

  const tombolKontak = document.getElementById('kontak-tombol');
  if (tombolKontak) {
    tombolKontak.textContent = kontak.tombol || 'Hubungi Kami';
    tombolKontak.href = waNomor ? `https://wa.me/${waNomor}` : '#kontak';
  }
}

function renderDaftarJasa(daftarJasa) {
  const wadah = document.getElementById('daftar-jasa');
  wadah.innerHTML = '';

  if (daftarJasa.length === 0) {
    wadah.innerHTML = '<p>Belum ada daftar jasa yang ditambahkan.</p>';
    return;
  }

  daftarJasa.forEach((item, index) => {
    const baris = document.createElement('article');
    baris.className = 'baris-jasa';

    const nomor = document.createElement('span');
    nomor.className = 'nomor-jasa';
    nomor.textContent = String(index + 1).padStart(2, '0');

    const konten = document.createElement('div');
    konten.className = 'konten-jasa';

    const kepala = document.createElement('div');
    kepala.className = 'kepala-jasa';

    const judul = document.createElement('h3');
    judul.textContent = item.nama || '';

    const harga = document.createElement('span');
    harga.className = 'harga-jasa';
    harga.textContent = item.harga || '';

    const deskripsi = document.createElement('p');
    deskripsi.className = 'deskripsi-jasa';
    deskripsi.textContent = item.deskripsi || '';

    kepala.append(judul, harga);
    konten.append(kepala, deskripsi);
    baris.append(nomor, konten);
    wadah.appendChild(baris);
  });
}

function renderGaleri(daftarGaleri) {
  const wadah = document.getElementById('daftar-galeri');
  wadah.innerHTML = '';

  if (daftarGaleri.length === 0) {
    wadah.innerHTML = '<p>Belum ada karya yang ditampilkan.</p>';
    return;
  }

  daftarGaleri.forEach((karya) => {
    const kartu = document.createElement('article');
    kartu.className = 'kartu-galeri';

    const bingkai = document.createElement('div');
    bingkai.className = 'bingkai-gambar';

    const img = document.createElement('img');
    img.src = karya.gambar_url || '';
    img.alt = karya.judul || 'Karya Studio';
    img.loading = 'lazy';
    bingkai.appendChild(img);

    const kategori = document.createElement('span');
    kategori.className = 'kategori-tag';
    kategori.textContent = karya.kategori || 'Karya';

    const judul = document.createElement('h3');
    judul.textContent = karya.judul || '';

    const deskripsi = document.createElement('p');
    deskripsi.textContent = karya.deskripsi || '';

    kartu.append(bingkai, kategori, judul, deskripsi);
    wadah.appendChild(kartu);
  });
}

function setText(id, nilai) {
  const el = document.getElementById(id);
  if (el && nilai !== undefined) {
    el.textContent = nilai;
  }
}

function aktifkanAnimasiScroll() {
  const elemen = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    elemen.forEach((el) => el.classList.add('terlihat'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('terlihat');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  elemen.forEach((el) => observer.observe(el));
}

document.addEventListener('DOMContentLoaded', () => {
  aktifkanAnimasiScroll();
  muatKontenWebsite();
});
