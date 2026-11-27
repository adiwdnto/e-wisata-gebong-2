import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Check, Compass,
  Flower2, Leaf, Menu, Mountain, ShieldCheck, Sparkles, TreePine, Users, X
} from 'lucide-react';
import { api, formatDate, rupiah } from './api.js';

const initialCatalog = { attractions: [], packages: [], events: [], guides: [] };
const today = () => new Date().toISOString().slice(0, 10);

function ImagePanel({ src, className = '' }) {
  return (
    <div className={`image-panel ${className}`} style={src ? { backgroundImage: `url("${src}")` } : undefined}>
      {!src && <><span className="image-sun" /><span className="image-hill hill-one" /><span className="image-hill hill-two" /><span className="image-leaf">✳</span></>}
    </div>
  );
}

function SectionHeading({ eyebrow, title, copy, link }) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {copy && <p>{copy}</p>}
      </div>
      {link && <a className="text-link" href={link.href}>{link.label}<ArrowRight size={16} /></a>}
    </div>
  );
}

function Dialog({ title, onClose, children, wide = false }) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <button className="icon-button modal-close" type="button" onClick={onClose} aria-label="Tutup"><X size={20} /></button>
        {children}
      </section>
    </div>
  );
}

function AuthDialog({ onClose, onSignedIn }) {
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      const result = await api(`/auth/${mode === 'login' ? 'login' : 'register'}`, {
        method: 'POST',
        body: JSON.stringify({
          fullName: form.get('fullName'),
          email: form.get('email'),
          password: form.get('password'),
          phone: form.get('phone')
        })
      });
      onSignedIn(result);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog title="Masuk ke akun" onClose={onClose}>
      <span className="eyebrow">Selamat datang</span>
      <h2>{mode === 'login' ? 'Mari berkenalan lagi.' : 'Mulai perjalananmu.'}</h2>
      <p className="modal-copy">{mode === 'login' ? 'Masuk untuk melihat rencana perjalanan dan pemesananmu.' : 'Buat akun pengunjung untuk memesan pengalaman di Gebong Memarong.'}</p>
      <form className="form-stack" onSubmit={submit}>
        {mode === 'register' && <>
          <label>Nama lengkap<input name="fullName" autoComplete="name" required minLength="2" /></label>
          <label>Nomor telepon <span className="optional">(opsional)</span><input name="phone" autoComplete="tel" /></label>
        </>}
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Kata sandi<input name="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength="8" required /></label>
        {error && <p className="form-error">{error}</p>}
        <button className="button button-dark button-full" disabled={busy}>{busy ? 'Memproses…' : mode === 'login' ? 'Masuk' : 'Buat akun'}<ArrowRight size={17} /></button>
      </form>
      <p className="switch-auth">
        {mode === 'login' ? 'Belum punya akun?' : 'Sudah memiliki akun?'}
        <button type="button" onClick={() => { setError(''); setMode(mode === 'login' ? 'register' : 'login'); }}>
          {mode === 'login' ? 'Daftar' : 'Masuk'}
        </button>
      </p>
    </Dialog>
  );
}

function BookingDialog({ selection, onClose, onComplete, user }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const itemName = selection.item.name;
  const unitPrice = selection.type === 'GUIDE' ? selection.item.dailyRate : selection.item.ticketPrice ?? selection.item.price;
  const perPerson = selection.type === 'PACKAGE' ? Boolean(selection.item.pricePerPerson) : selection.type !== 'GUIDE';
  const eventStartDate = String(selection.item.startDate || '').slice(0, 10);
  const defaultDate = selection.type === 'EVENT' && eventStartDate > today() ? eventStartDate : today();

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const groupSize = Number(form.get('groupSize'));
    const body = {
      bookingType: selection.type,
      visitDate: form.get('visitDate'),
      groupSize,
      notes: form.get('notes')
    };
    if (selection.type === 'VISIT') body.attractionId = selection.item.id;
    if (selection.type === 'GUIDE') body.guideId = selection.item.id;
    if (selection.type === 'PACKAGE') body.packageId = selection.item.id;
    if (selection.type === 'EVENT') body.eventId = selection.item.id;
    try {
      const response = await api('/bookings', { method: 'POST', body: JSON.stringify(body) });
      setResult(response);
      onComplete();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog title="Pesan pengalaman" onClose={onClose}>
      {result ? (
        <div className="booking-success">
          <span className="success-icon"><Check size={24} /></span>
          <span className="eyebrow">Pemesanan diterima</span>
          <h2>Perjalananmu mulai terasa dekat.</h2>
          <p>Nomor pemesanan <strong>#{result.bookingId}</strong> · {rupiah(result.totalAmount)}. Status pembayaran menunggu konfirmasi manual pengelola.</p>
          <button className="button button-dark button-full" onClick={onClose}>Selesai</button>
        </div>
      ) : (
        <>
          <span className="eyebrow">Rencana perjalanan</span>
          <h2>Pesan {selection.type === 'GUIDE' ? 'pemandu' : selection.type === 'PACKAGE' ? 'paket' : selection.type === 'EVENT' ? 'event' : 'kunjungan'}.</h2>
          <div className="booking-item"><span>{itemName}</span><strong>{rupiah(unitPrice)}{selection.type === 'GUIDE' ? ' / hari' : perPerson ? ' / orang' : ' / paket'}</strong></div>
          <form className="form-stack" onSubmit={submit}>
            <label>Tanggal kunjungan<input name="visitDate" type="date" min={today()} defaultValue={defaultDate} required /></label>
            <label>Jumlah peserta<input name="groupSize" type="number" min="1" max="30" defaultValue="2" required /></label>
            <label>Catatan untuk pengelola <span className="optional">(opsional)</span><textarea name="notes" rows="3" placeholder="Ceritakan kebutuhan khususmu…" /></label>
            {error && <p className="form-error">{error}</p>}
            <p className="payment-note">Pembayaran dilakukan langsung sesuai instruksi pengelola. Belum ada pembayaran online.</p>
            <button className="button button-dark button-full" disabled={busy}>{busy ? 'Mengirim…' : 'Ajukan pemesanan'}<ArrowRight size={17} /></button>
          </form>
        </>
      )}
    </Dialog>
  );
}

function AdminPanel({ onClose, catalog, onRefresh }) {
  const [tab, setTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [guides, setGuides] = useState([]);
  const [allAttractions, setAllAttractions] = useState([]);
  const [packages, setPackages] = useState([]);
  const [events, setEvents] = useState([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [setupGuideId, setSetupGuideId] = useState(null);
  const [accountBusy, setAccountBusy] = useState(false);

  async function load() {
    try {
      const [bookingRows, guideRows, attractionRows, packageRows, eventRows] = await Promise.all([
        api('/bookings/admin'), api('/admin/guides'), api('/admin/attractions'),
        api('/admin/packages'), api('/admin/events')
      ]);
      setBookings(bookingRows);
      setGuides(guideRows);
      setAllAttractions(attractionRows);
      setPackages(packageRows);
      setEvents(eventRows);
    } catch (requestError) {
      setError(requestError.message);
    }
  }
  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (!editId || !editingItem) return;
    const form = document.querySelector('.admin-form');
    if (!form) return;
    Object.entries(editingItem).forEach(([key, value]) => {
      if (key === 'attractionIds' && Array.isArray(value)) {
        form.querySelectorAll('[name="attractionIds"]').forEach((input) => {
          input.checked = value.map(Number).includes(Number(input.value));
        });
        return;
      }
      const field = form.elements.namedItem(key);
      if (field && typeof field.value !== 'undefined') {
        field.value = ['pricePerPerson', 'isPublished'].includes(key) ? String(Boolean(value)) : value ?? '';
      }
    });
  }, [editId, editingItem, tab]);

  async function submit(event) {
    event.preventDefault();
    setNotice('');
    setError('');
    setBusy(true);
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    try {
      if (tab === 'attractions') {
        const body = {
          ...data,
          longitude: Number(data.longitude),
          latitude: Number(data.latitude),
          ticketPrice: Number(data.ticketPrice),
          isPublished: data.isPublished !== 'false'
        };
        await api(`/admin/attractions${editId ? `/${editId}` : ''}`, { method: editId ? 'PUT' : 'POST', body: JSON.stringify(body) });
      } else if (tab === 'packages') {
        const body = {
          ...data, durationDays: Number(data.durationDays), price: Number(data.price),
          pricePerPerson: data.pricePerPerson === 'true',
          maxPeople: data.maxPeople ? Number(data.maxPeople) : null,
          attractionIds: Array.from(form.querySelectorAll('[name="attractionIds"]:checked')).map((input) => Number(input.value)),
          isPublished: data.isPublished !== 'false'
        };
        await api(`/admin/packages${editId ? `/${editId}` : ''}`, { method: editId ? 'PUT' : 'POST', body: JSON.stringify(body) });
      } else if (tab === 'events') {
        const body = { ...data, ticketPrice: Number(data.ticketPrice), isPublished: data.isPublished !== 'false' };
        await api(`/admin/events${editId ? `/${editId}` : ''}`, { method: editId ? 'PUT' : 'POST', body: JSON.stringify(body) });
      } else {
        await api('/admin/guides', {
          method: 'POST',
          body: JSON.stringify({ ...data, dailyRate: Number(data.dailyRate) })
        });
      }
      form.reset();
      setEditId(null);
      setEditingItem(null);
      setNotice('Data berhasil disimpan.');
      await load();
      onRefresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function startEdit(item, kind) {
    setEditId(item.id);
    setEditingItem(item);
    setTab(kind);
  }

  async function provisionGuideAccount(event, guideId) {
    event.preventDefault();
    const form = event.currentTarget;
    setError('');
    setAccountBusy(true);
    try {
      await api(`/admin/guides/${guideId}/account`, {
        method: 'PATCH',
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      form.reset();
      setSetupGuideId(null);
      setNotice('Akun pemandu berhasil diaktifkan.');
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setAccountBusy(false);
    }
  }

  async function updatePayment(booking, paymentStatus) {
    setError('');
    try {
      await api(`/bookings/admin/${booking.id}/payment`, {
        method: 'PATCH',
        body: JSON.stringify({ paymentStatus, paymentMethod: booking.paymentMethod || 'ONSITE' })
      });
      setNotice(`Status pemesanan #${booking.id} diperbarui.`);
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const tabs = [
    ['bookings', 'Pemesanan'], ['attractions', 'Tempat wisata'], ['packages', 'Paket wisata'],
    ['events', 'Event budaya'], ['guides', 'Pemandu']
  ];

  return (
    <section className="dashboard-wrap" id="dashboard">
      <div className="dashboard-top">
        <div><span className="eyebrow">Ruang pengelola</span><h2>Dashboard admin</h2></div>
        <button className="icon-button" onClick={onClose} aria-label="Tutup dashboard"><X size={20} /></button>
      </div>
      <div className="dashboard-tabs">
        {tabs.map(([id, label]) => <button key={id} className={tab === id ? 'active' : ''} onClick={() => { setTab(id); setEditId(null); setEditingItem(null); }}>{label}</button>)}
      </div>
      {error && <p className="notice error-notice">{error}</p>}
      {notice && <p className="notice success-notice">{notice}</p>}
      {tab === 'bookings' && (
        <div className="table-wrap">
          <table><thead><tr><th>Tamu</th><th>Perjalanan</th><th>Tanggal</th><th>Total</th><th>Pembayaran</th></tr></thead>
            <tbody>{bookings.map((item) => <tr key={item.id}>
              <td><strong>{item.customerName}</strong><small>{item.customerEmail || 'Email belum tersedia'}</small></td>
              <td>{item.attractionName || item.packageName || item.eventName || (item.guideName ? `Pemandu · ${item.guideName}` : item.bookingType)}</td>
              <td>{formatDate(item.visitDate)}</td><td>{rupiah(item.totalAmount)}</td>
              <td><select value={item.paymentStatus} onChange={(event) => updatePayment(item, event.target.value)}>
                <option value="PENDING">Menunggu</option><option value="PAID">Lunas</option><option value="CANCELLED">Dibatalkan</option>
              </select></td>
            </tr>)}</tbody>
          </table>
          {!bookings.length && <p className="empty-state">Belum ada pemesanan.</p>}
        </div>
      )}
      {tab !== 'bookings' && (
        <div className="admin-content">
          <form className="admin-form form-stack" onSubmit={submit}>
            <h3>{tab === 'guides' ? 'Tambah pemandu' : `${editId ? 'Ubah' : 'Tambah'} ${tabs.find(([id]) => id === tab)?.[1].toLowerCase()}`}</h3>
            {tab === 'attractions' && <>
              <label>Nama tempat<input name="name" required /></label>
              <label>Kategori<select name="category"><option value="RUMAH_ADAT">Rumah adat</option><option value="BUDAYA">Budaya</option><option value="FASILITAS">Fasilitas</option></select></label>
              <div className="form-grid"><label>Harga tiket<input name="ticketPrice" type="number" min="0" defaultValue="0" /></label><label>Jam buka<input name="openingHours" placeholder="Contoh: 09.00–17.00" /></label></div>
              <div className="form-grid"><label>Longitude<input name="longitude" type="number" step="any" min="-180" max="180" required /></label><label>Latitude<input name="latitude" type="number" step="any" min="-90" max="90" required /></label></div>
              <label>Alamat<input name="address" /></label><label>URL foto<input name="imageUrl" type="url" /></label><label>Deskripsi<textarea name="description" rows="3" /></label>
              <label>Status publik<select name="isPublished"><option value="true">Tampilkan</option><option value="false">Sembunyikan</option></select></label>
            </>}
            {tab === 'packages' && <>
              <label>Nama paket<input name="name" required /></label><label>Deskripsi<textarea name="description" rows="3" /></label>
              <div className="form-grid"><label>Durasi (hari)<input name="durationDays" type="number" min="1" defaultValue="1" /></label><label>Harga<input name="price" type="number" min="0" defaultValue="0" /></label></div>
              <div className="form-grid"><label>Harga dihitung<select name="pricePerPerson"><option value="true">Per orang</option><option value="false">Per paket</option></select></label><label>Maks. peserta<input name="maxPeople" type="number" min="1" /></label></div>
              <label>URL foto<input name="imageUrl" type="url" /></label>
              <fieldset><legend>Tempat dalam paket</legend><div className="check-list">{catalog.attractions.map((item) => <label key={item.id}><input type="checkbox" name="attractionIds" value={item.id} />{item.name}</label>)}</div></fieldset>
              <label>Status publik<select name="isPublished"><option value="true">Tampilkan</option><option value="false">Sembunyikan</option></select></label>
            </>}
            {tab === 'events' && <>
              <label>Nama event<input name="name" required /></label><label>Deskripsi<textarea name="description" rows="3" /></label>
              <div className="form-grid"><label>Tanggal mulai<input name="startDate" type="date" required /></label><label>Tanggal selesai<input name="endDate" type="date" required /></label></div>
              <div className="form-grid"><label>Lokasi<input name="venue" /></label><label>Harga tiket<input name="ticketPrice" type="number" min="0" defaultValue="0" /></label></div>
              <label>URL foto<input name="imageUrl" type="url" /></label>
              <label>Status publik<select name="isPublished"><option value="true">Tampilkan</option><option value="false">Sembunyikan</option></select></label>
            </>}
            {tab === 'guides' && <>
              <label>Nama lengkap<input name="fullName" required /></label><div className="form-grid"><label>Email<input name="email" type="email" required /></label><label>Telepon<input name="phone" /></label></div>
              <label>Kata sandi awal<input name="password" type="password" minLength="8" required /></label>
              <label>Spesialisasi<input name="specialization" required /></label><label>Tarif harian<input name="dailyRate" type="number" min="0" required /></label>
            </>}
            <div className="form-actions"><button className="button button-dark" disabled={busy}>{busy ? 'Menyimpan…' : editId ? 'Simpan perubahan' : tab === 'guides' ? 'Buat akun pemandu' : 'Simpan data'}<Check size={16} /></button>{editId && <button className="text-button" type="button" onClick={() => { setEditId(null); setEditingItem(null); document.querySelector('.admin-form')?.reset(); }}>Batal ubah</button>}</div>
          </form>
          {tab === 'attractions' && <ManagedList title="Tempat tersimpan" items={allAttractions} onEdit={(item) => startEdit(item, tab)} />}
          {tab === 'packages' && <ManagedList title="Paket tersimpan" items={packages} onEdit={(item) => startEdit(item, tab)} />}
          {tab === 'events' && <ManagedList title="Event tersimpan" items={events} onEdit={(item) => startEdit(item, tab)} />}
          {tab === 'guides' && <div className="managed-list">
            <h3>Pemandu terdaftar</h3>
            {guides.map((item) => <div className="guide-admin-item" key={item.id}>
              <div className="managed-row">
                <span><strong>{item.name}</strong><small>{item.specialization} · {rupiah(item.dailyRate)}/hari{item.email ? ` · ${item.email}` : ' · akun belum aktif'}</small></span>
                <select value={item.status} onChange={async (event) => { try { await api(`/admin/guides/${item.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: event.target.value }) }); await load(); } catch (e) { setError(e.message); } }}><option value="AVAILABLE">Tersedia</option><option value="BUSY">Tidak tersedia</option></select>
                {!item.email && <button className="text-button" onClick={() => setSetupGuideId(setupGuideId === item.id ? null : item.id)}>Aktifkan akun</button>}
              </div>
              {setupGuideId === item.id && <form className="account-form form-stack" onSubmit={(event) => provisionGuideAccount(event, item.id)}>
                <label>Email pemandu<input name="email" type="email" required /></label>
                <label>Kata sandi awal<input name="password" type="password" minLength="8" maxLength="72" required /></label>
                <button className="button button-dark" disabled={accountBusy}>{accountBusy ? 'Mengaktifkan…' : 'Simpan akses'}</button>
              </form>}
            </div>)}
          </div>}
        </div>
      )}
    </section>
  );
}

function ManagedList({ title, items, onEdit }) {
  return (
    <div className="managed-list"><h3>{title}</h3>
      {items.map((item) => <div className="managed-row" key={item.id}>
        <span><strong>{item.name}</strong><small>{item.description || (item.price !== undefined ? rupiah(item.price) : rupiah(item.ticketPrice))}</small></span>
        <button className="text-button" onClick={() => onEdit(item)}>Ubah</button>
      </div>)}
      {!items.length && <p className="empty-state">Belum ada data.</p>}
    </div>
  );
}

function GuidePanel({ onClose }) {
  const [profile, setProfile] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function load() {
    try {
      const [guide, dates, reservations] = await Promise.all([
        api('/guide/me'), api('/guide/availability'), api('/guide/bookings')
      ]);
      setProfile(guide);
      setAvailability(dates);
      setBookings(reservations);
    } catch (requestError) { setError(requestError.message); }
  }
  useEffect(() => { load(); }, []);

  async function saveAvailability(event) {
    event.preventDefault();
    setError('');
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await api('/guide/availability', { method: 'PUT', body: JSON.stringify({ ...data, isAvailable: data.isAvailable === 'true' }) });
      setNotice('Jadwal ketersediaan tersimpan.');
      await load();
    } catch (requestError) { setError(requestError.message); }
  }

  async function saveProfile(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await api('/guide/me', { method: 'PUT', body: JSON.stringify({ ...data, dailyRate: Number(data.dailyRate) }) });
      setNotice('Profil pemandu tersimpan.');
      await load();
    } catch (requestError) { setError(requestError.message); }
  }

  return (
    <section className="dashboard-wrap" id="dashboard">
      <div className="dashboard-top"><div><span className="eyebrow">Ruang pemandu</span><h2>Jadwal & perjalanan</h2></div><button className="icon-button" onClick={onClose} aria-label="Tutup dashboard"><X size={20} /></button></div>
      {error && <p className="notice error-notice">{error}</p>}{notice && <p className="notice success-notice">{notice}</p>}
      <div className="guide-grid">
        <div>
          <form className="form-stack profile-form" onSubmit={saveProfile}>
            <h3>Profil pemandu</h3>
            <label>Spesialisasi<input name="specialization" value={profile?.specialization || ''} onChange={(event) => setProfile({ ...profile, specialization: event.target.value })} required /></label>
            <label>Tarif harian<input name="dailyRate" type="number" min="0" value={profile?.dailyRate ?? 0} onChange={(event) => setProfile({ ...profile, dailyRate: event.target.value })} required /></label>
            <button className="button button-dark">Simpan profil</button>
          </form>
          <form className="form-stack profile-form" onSubmit={saveAvailability}>
            <h3>Atur ketersediaan</h3>
            <label>Tanggal<input name="date" type="date" min={today()} required /></label>
            <div className="form-grid"><label>Mulai<input name="startTime" type="time" defaultValue="08:00" /></label><label>Selesai<input name="endTime" type="time" defaultValue="17:00" /></label></div>
            <label>Status<select name="isAvailable"><option value="true">Tersedia</option><option value="false">Tidak tersedia</option></select></label>
            <button className="button button-dark">Simpan jadwal</button>
          </form>
          <div className="managed-list"><h3>Jadwal tersimpan</h3>{availability.map((item) => <div className="managed-row" key={item.id}><span>{formatDate(item.availableDate)} · {String(item.startTime).slice(0, 5)}–{String(item.endTime).slice(0, 5)}</span><strong>{item.isAvailable ? 'Tersedia' : 'Libur'}</strong></div>)}</div>
        </div>
        <div className="managed-list"><h3>Pemesanan ditugaskan</h3>{bookings.map((item) => <article className="guide-booking" key={item.id}><div><strong>{item.customerName}</strong><small>{formatDate(item.visitDate)} · {item.groupSize} peserta</small></div><span>{item.paymentStatus === 'PAID' ? 'Lunas' : 'Menunggu'} · {rupiah(item.totalAmount)}</span>{item.customerPhone && <small>Kontak: {item.customerPhone}</small>}{item.notes && <p>{item.notes}</p>}</article>)}{!bookings.length && <p className="empty-state">Belum ada pemesanan.</p>}</div>
      </div>
    </section>
  );
}

export default function App() {
  const [catalog, setCatalog] = useState(initialCatalog);
  const [catalogError, setCatalogError] = useState('');
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ewisata-user') || 'null'); } catch { return null; }
  });
  const [authOpen, setAuthOpen] = useState(false);
  const [booking, setBooking] = useState(null);
  const [dashboard, setDashboard] = useState('');
  const [myBookings, setMyBookings] = useState([]);
  const [bookingsError, setBookingsError] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState('');

  async function loadCatalog() {
    try {
      const [attractions, packages, events, guides] = await Promise.all([
        api('/attractions'), api('/packages'), api('/events'), api('/guides')
      ]);
      setCatalog({ attractions, packages, events, guides });
      setCatalogError('');
    } catch (error) {
      setCatalogError(error.message);
    }
  }
  useEffect(() => { loadCatalog(); }, []);

  const upcomingEvent = useMemo(() => catalog.events.find((event) => String(event.endDate).slice(0, 10) >= today()), [catalog.events]);

  async function signedIn(session) {
    localStorage.setItem('ewisata-token', session.token);
    localStorage.setItem('ewisata-user', JSON.stringify(session.user));
    setUser(session.user);
    setAuthOpen(false);
    setNotice(`Senang bertemu, ${session.user.fullName}.`);
    if (session.user.role === 'VISITOR') setDashboard('bookings');
  }

  async function loadMyBookings() {
    setBookingsError('');
    try { setMyBookings(await api('/bookings/mine')); } catch (error) { setBookingsError(error.message); }
  }

  function openDashboard(kind) {
    setDashboard(kind);
    setMobileMenu(false);
    if (kind === 'bookings') loadMyBookings();
    setTimeout(() => document.getElementById('dashboard')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
  }

  function signOut() {
    localStorage.removeItem('ewisata-token');
    localStorage.removeItem('ewisata-user');
    setUser(null);
    setDashboard('');
    setNotice('Kamu sudah keluar dari akun.');
  }

  function startBooking(type, item) {
    if (!user) {
      setNotice('Masuk atau daftar dahulu untuk membuat pemesanan.');
      setAuthOpen(true);
      return;
    }
    if (user.role !== 'VISITOR') {
      setNotice('Akun pengelola tidak dapat membuat pemesanan pengunjung.');
      return;
    }
    setBooking({ type, item });
  }

  return (
    <div className="site-shell">
      <div className="announcement"><Leaf size={14} /> Destinasi budaya & alam di Belitung Timur <span>—</span> <a href="#stories">Temukan kisahnya <ArrowUpRight size={13} /></a></div>
      <header className="site-header">
        <a className="brand" href="#" aria-label="Gebong Memarong beranda"><span className="brand-mark"><TreePine size={22} /></span><span>gebong<span className="brand-light">memarong</span><small>Belitung Timur · Indonesia</small></span></a>
        <button className="menu-toggle icon-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Buka navigasi">{mobileMenu ? <X size={21} /> : <Menu size={21} />}</button>
        <nav className={mobileMenu ? 'nav-links nav-open' : 'nav-links'}>
          <a onClick={() => setMobileMenu(false)} href="#places">Tempat</a><a onClick={() => setMobileMenu(false)} href="#experiences">Pengalaman</a><a onClick={() => setMobileMenu(false)} href="#events">Agenda budaya</a>
          {user?.role === 'VISITOR' && <button className="nav-quiet" onClick={() => openDashboard('bookings')}>Perjalananku</button>}
          {user?.role === 'ADMIN' && <button className="nav-quiet" onClick={() => openDashboard('admin')}>Kelola</button>}
          {user?.role === 'GUIDE' && <button className="nav-quiet" onClick={() => openDashboard('guide')}>Ruang pemandu</button>}
          {user ? <button className="nav-account" onClick={signOut}>{user.fullName.split(' ')[0]} <span>· Keluar</span></button> : <button className="nav-account" onClick={() => setAuthOpen(true)}>Masuk <ArrowUpRight size={15} /></button>}
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> Jelajahi dengan hati</span>
            <h1>Ruang untuk<br /><em>kembali alami.</em></h1>
            <p>Temukan rumah adat, jejak budaya, dan hangatnya cerita dari Gebong Memarong.</p>
            <div className="hero-actions"><a className="button button-dark" href="#places">Jelajahi tempat <ArrowRight size={17} /></a><a className="quiet-link" href="#stories">Kenali Gebong <ArrowDown size={15} /></a></div>
            <div className="hero-footnote"><span><span className="mini-avatar">G</span><span className="mini-avatar mini-avatar-two">M</span><span className="mini-avatar mini-avatar-three">B</span></span><small>Perjalanan sederhana,<br />kenangan yang menetap</small></div>
          </div>
          <div className="hero-art">
            <div className="hero-art-top"><span><Sparkles size={14} /> TEMUKAN KETENANGAN</span><span>01 — 04</span></div>
            <div className="landscape-art" aria-label="Ilustrasi lanskap alam Gebong Memarong">
              <div className="art-sun" /><div className="art-cloud cloud-one" /><div className="art-cloud cloud-two" />
              <div className="art-hill art-hill-back" /><div className="art-hill art-hill-front" />
              <div className="art-water" />
              <div className="art-tree tree-left"><i /><i /><i /><b /></div><div className="art-tree tree-right"><i /><i /><i /><b /></div>
              <div className="art-house"><span /><i /><i /><b /></div>
              <div className="art-caption"><span>01 / TEMPAT YANG MENJAGA CERITA</span><strong>Hening yang terasa dekat.</strong></div>
            </div>
            <div className="hero-art-bottom"><span>Belitung Timur, Kepulauan Bangka Belitung</span><span><Mountain size={15} /> Alam · Budaya · Cerita</span></div>
          </div>
          <div className="hero-stamp"><span>JELAJAHI<br />DENGAN<br /><i>LEMBUT</i></span><Leaf size={24} /></div>
        </section>

        <div className="trust-row"><span><ShieldCheck size={17} /> Perjalanan yang lebih bermakna</span><span><Flower2 size={17} /> Hormati budaya lokal</span><span><Compass size={17} /> Jelajahi dengan pemandu</span><span><Users size={17} /> Untuk semua cerita</span></div>

        {catalogError && <div className="global-error"><strong>Katalog belum dapat dimuat.</strong> {catalogError} <button onClick={loadCatalog}>Coba lagi</button></div>}
        {notice && <div className="toast"><span>{notice}</span><button aria-label="Tutup pesan" onClick={() => setNotice('')}><X size={15} /></button></div>}

        {dashboard === 'admin' && <AdminPanel catalog={catalog} onClose={() => setDashboard('')} onRefresh={loadCatalog} />}
        {dashboard === 'guide' && <GuidePanel onClose={() => setDashboard('')} />}
        {dashboard === 'bookings' && <section className="dashboard-wrap" id="dashboard">
          <div className="dashboard-top"><div><span className="eyebrow">Ruang pribadi</span><h2>Perjalananku</h2></div><button className="icon-button" onClick={() => setDashboard('')} aria-label="Tutup pemesanan"><X size={20} /></button></div>
          {bookingsError && <p className="notice error-notice">{bookingsError}</p>}
          {myBookings.length ? <div className="my-bookings">{myBookings.map((item) => <article className="my-booking" key={item.id}><span className="booking-number">#{item.id}</span><div><strong>{item.attractionName || item.packageName || item.eventName || (item.guideName ? `Pemandu · ${item.guideName}` : item.bookingType)}</strong><small>{formatDate(item.visitDate)} · {item.groupSize} peserta</small></div><div><strong>{rupiah(item.totalAmount)}</strong><small className={`status-${item.paymentStatus.toLowerCase()}`}>{item.paymentStatus === 'PAID' ? 'Lunas' : item.paymentStatus === 'CANCELLED' ? 'Dibatalkan' : 'Menunggu konfirmasi'}</small></div></article>)}</div> : !bookingsError && <p className="empty-state">Belum ada rencana perjalanan. Temukan pengalaman yang ingin kamu simpan.</p>}
        </section>}

        <section className="intro-section" id="stories">
          <div className="intro-note"><span className="eyebrow">Tempat yang punya cerita</span><span className="leaf-doodle">✳</span></div>
          <div className="intro-text"><h2>Bukan sekadar tempat singgah.<br /><em>Ini cara pulang ke hal sederhana.</em></h2><p>Di sini, alam dan tradisi berjalan beriringan. Luangkan waktu untuk mendengar kisahnya, mengenal ruangnya, dan merayakan budaya dengan penuh hormat.</p></div>
        </section>

        <section className="content-section" id="places">
          <SectionHeading eyebrow="Jelajahi perlahan" title="Tempat yang layak dikenang." copy="Setiap sudut menyimpan cerita—temukan yang ingin kamu bawa pulang." link={{ href: '#experiences', label: 'Semua pengalaman' }} />
          <div className="card-grid place-grid">
            {catalog.attractions.map((item, index) => <article className="place-card" key={item.id}>
              <div className="card-image-wrap"><ImagePanel src={item.imageUrl} className={`card-art card-art-${index % 3}`} /><span className="image-index">0{index + 1}</span><span className="category-chip">{String(item.category).replaceAll('_', ' ')}</span></div>
              <div className="card-body"><div><h3>{item.name}</h3><span className="card-location"><Compass size={13} />{item.address || 'Gebong Memarong, Belitung Timur'}</span></div><p>{item.description || 'Temukan lebih banyak tentang tempat ini dan kisah yang tumbuh di dalamnya.'}</p><div className="card-bottom"><span>{Number(item.ticketPrice) > 0 ? `${rupiah(item.ticketPrice)} / orang` : 'Harga kunjungan konfirmasi'}</span><button className="round-arrow" aria-label={`Pesan kunjungan ke ${item.name}`} onClick={() => startBooking('VISIT', item)}><ArrowUpRight size={18} /></button></div></div>
            </article>)}
          </div>
          {!catalogError && !catalog.attractions.length && <p className="empty-state">Informasi tempat wisata akan segera hadir.</p>}
        </section>

        <section className="experience-band" id="experiences">
          <div className="experience-intro"><span className="eyebrow">Rancang hari yang bermakna</span><h2>Lebih dari melihat.<br /><em>Rasakan ceritanya.</em></h2><p>Pilih perjalanan yang sesuai ritmemu. Bersama pemandu lokal, langkah kecil bisa membuka banyak cerita.</p><div className="experience-marks"><span><Leaf size={18} /></span><span>Pelan-pelan, lebih dekat</span></div></div>
          <div className="experience-options">
            <div className="experience-option"><span className="experience-icon"><Compass size={21} /></span><div><span className="eyebrow">01 — BERSAMA WARGA LOKAL</span><h3>Temani langkahmu.</h3><p>Pemandu lokal berbagi kisah dan menunjukkan sudut yang mungkin terlewat.</p><div className="guide-list">{catalog.guides.map((guide) => <div className="guide-row" key={guide.id}><span className="guide-avatar">{guide.name.charAt(0)}</span><span><strong>{guide.name}</strong><small>{guide.specialization || 'Pemandu lokal'}</small></span><span className="guide-price">{rupiah(guide.dailyRate)}<small>per hari</small></span><button className="round-arrow" onClick={() => startBooking('GUIDE', guide)} aria-label={`Pesan pemandu ${guide.name}`}><ArrowUpRight size={17} /></button></div>)}</div></div></div>
            <div className="experience-divider" />
            <div className="experience-option"><span className="experience-icon"><TreePine size={21} /></span><div><span className="eyebrow">02 — PILIHAN YANG SUDAH DIRANGKAI</span><h3>Jelajah lebih utuh.</h3><p>Paket perjalanan yang merangkai tempat, waktu, dan pengalaman jadi satu.</p><div className="package-list">{catalog.packages.map((item) => <article className="package-row" key={item.id}><div><strong>{item.name}</strong><small>{item.durationDays} hari · {item.attractions?.length || 0} tempat</small></div><span>{rupiah(item.price)}<small>{item.pricePerPerson ? 'per orang' : 'per paket'}</small></span><button className="round-arrow" onClick={() => startBooking('PACKAGE', item)} aria-label={`Pesan paket ${item.name}`}><ArrowUpRight size={17} /></button></article>)}</div></div>
          </div>
          </div>
          {!catalog.packages.length && !catalog.guides.length && <p className="empty-state">Pilihan pemandu dan paket akan ditampilkan di sini.</p>}
        </section>

        <section className="event-section" id="events">
          <div className="event-art"><span className="event-kicker"><Flower2 size={15} /> KALENDER KEHIDUPAN LOKAL</span><div className="event-illustration"><div className="event-moon" /><div className="event-flower flower-a">✳</div><div className="event-flower flower-b">✳</div><div className="event-leaf leaf-a" /><div className="event-leaf leaf-b" /><div className="event-arch" /></div><div className="event-art-caption"><span>Tradisi tumbuh saat dirayakan bersama.</span><span>— Catatan perjalanan</span></div></div>
          <div className="event-copy"><span className="eyebrow">Agenda budaya</span><h2>Rayakan cerita<br /><em>yang terus hidup.</em></h2><p>Temukan waktu-waktu istimewa untuk berkumpul, mengenal tradisi, dan merayakan kebersamaan.</p>
            {upcomingEvent ? <article className="event-feature"><span className="event-date"><CalendarDays size={16} />{formatDate(upcomingEvent.startDate)}{String(upcomingEvent.endDate).slice(0, 10) !== String(upcomingEvent.startDate).slice(0, 10) ? ` – ${formatDate(upcomingEvent.endDate)}` : ''}</span><h3>{upcomingEvent.name}</h3><p>{upcomingEvent.description || 'Bergabung dalam perayaan budaya dan temukan kisah di baliknya.'}</p><div className="event-feature-bottom"><span>{rupiah(upcomingEvent.ticketPrice)} / orang</span><button className="button button-outline" onClick={() => startBooking('EVENT', upcomingEvent)}>Lihat acara <ArrowRight size={16} /></button></div></article> : <div className="event-empty"><CalendarDays size={20} /><span>Belum ada agenda terdekat yang diumumkan.</span></div>}
            {catalog.events.length > 1 && <div className="event-list">{catalog.events.filter((event) => event.id !== upcomingEvent?.id).map((event) => <article key={event.id}><span>{formatDate(event.startDate)}</span><strong>{event.name}</strong><button className="round-arrow" onClick={() => startBooking('EVENT', event)} aria-label={`Pesan ${event.name}`}><ArrowUpRight size={16} /></button></article>)}</div>}
          </div>
        </section>

        <section className="closing-cta"><div className="cta-leaf cta-leaf-one" /><div className="cta-leaf cta-leaf-two" /><span className="eyebrow">Perjalanan dimulai dari rasa ingin tahu</span><h2>Ambil jeda.<br /><em>Temukan yang berarti.</em></h2><a className="button button-light" href="#places">Mulai jelajah <ArrowRight size={17} /></a><span className="cta-foot">Gebong Memarong · Belitung Timur</span></section>
      </main>
      <footer className="site-footer"><a className="brand" href="#"><span className="brand-mark"><TreePine size={22} /></span><span>gebong<span className="brand-light">memarong</span><small>Belitung Timur · Indonesia</small></span></a><p>Tempat, cerita, dan manusia<br />yang menjaga kehidupan tetap dekat.</p><div className="footer-links"><a href="#places">Jelajahi</a><a href="#experiences">Pengalaman</a><a href="#events">Agenda</a></div><span className="copyright">© 2026 Gebong Memarong</span></footer>

      {authOpen && <AuthDialog onClose={() => setAuthOpen(false)} onSignedIn={signedIn} />}
      {booking && <BookingDialog selection={booking} user={user} onClose={() => { setBooking(null); if (user?.role === 'VISITOR') loadMyBookings(); }} onComplete={() => { setNotice('Pemesanan berhasil dikirim.'); }} />}
    </div>
  );
}
