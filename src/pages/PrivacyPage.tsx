import { navigate } from "@/hooks/use-hash-route";

/**
 * Kebijakan privasi (Fase 7). Isi harus selalu sesuai perilaku aplikasi
 * nyata; dokumen repo pendampingnya ada di docs/PRIVACY.md. Periksa kode
 * sebelum mengubah klaim di halaman ini.
 */

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "Ringkasnya",
    body: [
      "TAMSURA tidak memiliki akun, tidak memakai analitik atau pelacakan, dan tidak mengirim data bacaanmu ke server TAMSURA — karena memang tidak ada server TAMSURA. Hampir semua data tinggal di perangkat ini.",
      "Satu-satunya layanan pihak ketiga yang dihubungi aplikasi adalah CDN audio AlQuran Cloud / Islamic Network, dan itu hanya saat kamu memutar atau mengunduh murottal.",
    ],
  },
  {
    title: "Data yang disimpan di perangkat ini",
    body: [
      "Di penyimpanan lokal browser (localStorage): posisi terakhir baca, ayat tersimpan, catatan pribadi, kemajuan dan hari bacaan, sasaran harian, serta pengaturan tampilan dan huruf. Posisi terakhir murottal per surah dan pilihan kecepatan dengarkan terjemahan juga disimpan di perangkat.",
      "Di cache browser (Cache Storage): berkas aplikasi dan huruf agar dapat dibuka tanpa internet, data surah/pencarian/catatan kaki yang pernah kamu buka, dan murottal yang kamu unduh sendiri per surah.",
      "Data ini tidak dikirim ke mana pun oleh aplikasi. Menghapus data situs di browser akan menghapusnya; gunakan ekspor cadangan di Pengaturan bila ingin menyimpannya.",
    ],
  },
  {
    title: "Yang membutuhkan internet dan terlihat pihak lain",
    body: [
      "Membuka aplikasi pertama kali, membuka surah atau pencarian pertama kali, dan memeriksa versi baru mengunduh berkas dari tempat aplikasi ini di-hosting. Seperti kunjungan web biasa, penyedia hosting dapat melihat alamat IP dan berkas yang diminta dalam catatan servernya.",
      "Memutar murottal secara streaming atau mengunduhnya menghubungi CDN AlQuran Cloud / Islamic Network (cdn.islamic.network). Penyedia itu dapat melihat alamat IP perangkatmu dan surah yang diminta, sesuai kebijakan mereka. Murottal yang sudah diunduh diputar dari perangkat tanpa menghubungi CDN lagi.",
      "Dengarkan terjemahan memakai suara bawaan perangkatmu (Web Speech API). Teks terjemahan dibacakan di perangkat; aplikasi tidak mengirim teks itu ke server mana pun. Sebagian perangkat dapat memakai suara dari layanan sistem operasinya — itu di luar kendali aplikasi.",
    ],
  },
  {
    title: "Laporan kesalahan teks",
    body: [
      "Tombol Laporkan pada ayat hanya menyusun teks laporan di perangkatmu. Tidak ada yang terkirim sebelum kamu memilih sendiri: menyalin laporan, atau membuka GitHub Issues dan menekan tombol kirim di sana.",
      "Laporan yang dikirim lewat GitHub terlihat oleh publik, jadi jangan tulis nama, nomor telepon, atau data pribadi lain di dalamnya.",
    ],
  },
  {
    title: "Cadangan",
    body: [
      "Ekspor cadangan membuat satu berkas JSON berisi data bacaanmu di perangkat ini. Berkas itu milikmu; aplikasi tidak mengunggahnya. Hati-hati membagikannya, karena isinya mencakup catatan pribadi dan riwayat bacaan.",
    ],
  },
  {
    title: "Anak dan data sensitif",
    body: [
      "Aplikasi tidak meminta nama, alamat, lokasi, kontak, atau data kesehatan, dan tidak dirancang mengumpulkan data anak. Catatan pribadi yang kamu tulis tersimpan hanya di perangkat ini.",
    ],
  },
  {
    title: "Perubahan kebijakan ini",
    body: [
      "Bila perilaku aplikasi berubah — misalnya kelak ada akun, analitik, atau server — halaman ini dan dokumen privasi di repository harus diperbarui sebelum perubahan itu dirilis, dan versi baru aplikasi akan menampilkannya.",
    ],
  },
];

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <h1 className="font-serif text-[28px] font-semibold leading-tight text-ink">Privasi</h1>
        <p className="mt-1.5 text-[15px] leading-relaxed text-muted">
          Bagaimana TAMSURA menangani data. Terakhir diperbarui 11 Desember 2026, untuk versi beta korpus
          belum terverifikasi.
        </p>
      </header>
      {SECTIONS.map((section) => (
        <section key={section.title} className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <h2 className="font-serif text-[19px] font-semibold text-ink">{section.title}</h2>
          {section.body.map((paragraph) => (
            <p key={paragraph} className="mt-2 text-[14.5px] leading-relaxed text-muted">
              {paragraph}
            </p>
          ))}
        </section>
      ))}
      <button
        type="button"
        onClick={() => navigate("/tentang")}
        className="touch-target-lg inline-flex items-center rounded-lg border border-line bg-surface px-4 text-[15px] font-semibold text-ink hover:border-gold/50"
      >
        Kembali ke Tentang
      </button>
    </div>
  );
}
