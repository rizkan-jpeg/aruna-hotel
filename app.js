// Aruna Hotel — simulated reservations stored in localStorage (no payment, no server).
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const U = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;
const iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const addDays = (s, n) => { const d = new Date(s + 'T00:00'); d.setDate(d.getDate() + n); return iso(d); };
const today = iso(new Date());
const nights = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 864e5);
const rp = n => 'Rp ' + Math.round(n).toLocaleString('id-ID');
const fd = s => new Date(s + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const TAX = .21;

const ROOMS = [
  { id: 'garden', name: 'Garden Deluxe', img: '1611892440504-42a792e24d32', price: 1250000, max: 2, units: 8, size: 32, bed: 'King or twin', view: 'Palm garden',
    desc: 'Teak, linen and a private terrace opening onto the palm garden. Our most-loved room for couples.' },
  { id: 'ocean', name: 'Ocean Premier', img: '1618773928121-c32242e63f39', price: 1850000, max: 2, units: 6, size: 38, bed: 'King', view: 'Sea',
    desc: 'Floor-to-ceiling windows framing the sea, a deep bathtub and morning light that wakes you gently.' },
  { id: 'studio', name: 'Studio Suite', img: '1578683010236-d716f9a3f461', price: 2400000, max: 3, units: 4, size: 54, bed: 'King + daybed', view: 'Garden & pool',
    desc: 'A separate lounge with a daybed, writing desk and space to spread out on longer stays.' },
  { id: 'villa', name: 'Aruna Villa', img: '1629140727571-9b5c6f6267b4', price: 4200000, max: 4, units: 1, size: 96, bed: '2 king bedrooms', view: 'Private plunge pool',
    desc: 'Our only villa: two bedrooms, a plunge pool and breakfast served on your own deck.' },
];

// Demo occupancy from "other guests" so availability checks have something to show.
const KEY = 'aruna-bookings';
function seed() {
  const s = (room, inOff, len) => ({ code: 'DEMO' + room.slice(0, 2).toUpperCase() + inOff, room, in: addDays(today, inOff), out: addDays(today, inOff + len), guests: 2, name: 'Other guest', mine: false, status: 'confirmed' });
  return [s('villa', 2, 4), s('villa', 9, 3), ...[0, 1, 2, 3].map(i => s('studio', 3 + i % 2, 3)), s('ocean', 1, 2)];
}
let bookings = JSON.parse(localStorage.getItem(KEY) || 'null') || seed();
const save = () => localStorage.setItem(KEY, JSON.stringify(bookings));
save();

const overlaps = (b, a, z) => b.status === 'confirmed' && b.in < z && a < b.out;
const free = (roomId, a, z) => ROOMS.find(r => r.id === roomId).units - bookings.filter(b => b.room === roomId && overlaps(b, a, z)).length;

// ---------- Search bar ----------
let search = { in: addDays(today, 1), out: addDays(today, 3), guests: 2 };
const bIn = $('#b-in'), bOut = $('#b-out');
bIn.min = today; bIn.value = search.in; bOut.min = addDays(search.in, 1); bOut.value = search.out;
bIn.addEventListener('change', () => { bOut.min = addDays(bIn.value, 1); if (bOut.value <= bIn.value) bOut.value = addDays(bIn.value, 1); });
$('#search-bar').addEventListener('submit', e => {
  e.preventDefault();
  if (!bIn.value || !bOut.value || bOut.value <= bIn.value) return;
  search = { in: bIn.value, out: bOut.value, guests: +$('#b-guests').value };
  renderRooms(true);
  $('#rooms').scrollIntoView({ behavior: 'smooth' });
});

function renderRooms(announce) {
  const n = nights(search.in, search.out);
  let open = 0;
  $('#room-list').innerHTML = ROOMS.map(r => {
    const left = free(r.id, search.in, search.out), fits = search.guests <= r.max, ok = left > 0 && fits;
    if (ok) open++;
    const badge = !fits ? `<span class="badge no">Up to ${r.max} guests</span>` : left <= 0 ? '<span class="badge no">Fully booked</span>' : left <= 2 ? `<span class="badge">Only ${left} left</span>` : '';
    return `<article class="room reveal">
      <div class="room-img"><img src="${U(r.img, 1300)}" alt="${r.name} interior" loading="lazy">${badge}</div>
      <div class="room-txt">
        <p class="over">${r.view}</p><h3>${r.name}</h3><p>${r.desc}</p>
        <ul class="specs"><li>${r.size} m²</li><li>${r.bed}</li><li>Up to ${r.max} guests</li></ul>
        <div class="price"><span><b>${rp(r.price)}</b> <small>/ night</small></span><small>${n} night${n > 1 ? 's' : ''} · ${rp(r.price * n)} before tax</small></div>
        <button class="btn-book" data-book="${r.id}" ${ok ? '' : 'disabled'}>${ok ? 'Reserve this room' : 'Not available for these dates'}</button>
      </div></article>`;
  }).join('');
  $('#avail-note').innerHTML = `${fd(search.in)} → ${fd(search.out)} · ${search.guests} guest${search.guests > 1 ? 's' : ''} — <b>${open} of ${ROOMS.length}</b> room types available`;
  observe();
}

// ---------- Booking dialog ----------
const dlg = $('#booking'), form = $('#bk-form');
form.room.innerHTML = ROOMS.map(r => `<option value="${r.id}">${r.name} — ${rp(r.price)} / night</option>`).join('');
function openBooking(roomId) {
  form.hidden = false; $('#bk-done').hidden = true; $('#bk-title').hidden = false;
  form.reset();
  form.room.value = roomId || 'garden';
  form.in.min = today; form.in.value = search.in; form.out.value = search.out;
  syncGuests(); form.guests.value = Math.min(search.guests, ROOMS.find(r => r.id === form.room.value).max);
  form.querySelectorAll('.f').forEach(f => f.classList.remove('bad')); form.querySelectorAll('.err').forEach(e => e.textContent = ''); $('#bk-err').textContent = '';
  summary(); dlg.showModal();
}
function syncGuests() {
  const r = ROOMS.find(x => x.id === form.room.value), cur = +form.guests.value || 2;
  form.guests.innerHTML = Array.from({ length: r.max }, (_, i) => `<option value="${i + 1}">${i + 1} guest${i ? 's' : ''}</option>`).join('');
  form.guests.value = Math.min(cur, r.max);
}
function summary() {
  const r = ROOMS.find(x => x.id === form.room.value), a = form.in.value, z = form.out.value;
  const n = a && z && z > a ? nights(a, z) : 0, sub = r.price * n;
  $('#bk-sum').innerHTML = `<img src="${U(r.img, 700)}" alt=""><h3>${r.name}</h3>
    <div class="lines">
      <div><span>${a ? fd(a) : '—'} → ${z ? fd(z) : '—'}</span><span>${n} night${n === 1 ? '' : 's'}</span></div>
      <div><span>${rp(r.price)} × ${n}</span><span>${rp(sub)}</span></div>
      <div><span>Taxes &amp; service (21%)</span><span>${rp(sub * TAX)}</span></div>
      <div class="total"><span>Total</span><b>${rp(sub * (1 + TAX))}</b></div>
    </div>`;
}
form.room.addEventListener('change', () => { syncGuests(); summary(); });
form.in.addEventListener('change', () => { form.out.min = addDays(form.in.value, 1); if (form.out.value <= form.in.value) form.out.value = addDays(form.in.value, 1); summary(); });
form.out.addEventListener('change', summary);

form.addEventListener('submit', e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form)), r = ROOMS.find(x => x.id === d.room);
  const errs = {
    in: !d.in ? 'Choose a date.' : d.in < today ? 'Check-in cannot be in the past.' : '',
    out: !d.out ? 'Choose a date.' : d.out <= d.in ? 'Must be after check-in.' : nights(d.in, d.out) > 30 ? 'Maximum stay is 30 nights.' : '',
    guests: +d.guests > r.max ? `Up to ${r.max} guests.` : '',
    name: d.name.trim().length < 3 ? 'Please enter your full name.' : '',
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim()) ? 'Please enter a valid email.' : '',
  };
  let first;
  for (const [k, m] of Object.entries(errs)) { const f = form.elements[k].closest('.f'); f.classList.toggle('bad', !!m); f.querySelector('.err').textContent = m; if (m && !first) first = form.elements[k]; }
  if (first) return first.focus();
  if (free(r.id, d.in, d.out) <= 0) { $('#bk-err').textContent = `${r.name} is fully booked for these dates. Try other dates or another room.`; return; }
  const code = 'AR' + Math.random().toString(36).slice(2, 7).toUpperCase();
  bookings.push({ code, room: r.id, in: d.in, out: d.out, guests: +d.guests, name: d.name.trim(), email: d.email.trim(), note: d.note.trim(), mine: true, status: 'confirmed', total: r.price * nights(d.in, d.out) * (1 + TAX), at: new Date().toISOString() });
  save();
  form.hidden = true; $('#bk-title').hidden = true; $('#bk-done').hidden = false;
  $('#bk-done').innerHTML = `<div class="done" role="status" tabindex="-1"><p class="over">Reservation confirmed</p><h2>Thank you, ${esc(d.name.trim().split(' ')[0])}.</h2>
    <code>${code}</code><p>${r.name} · ${fd(d.in)} → ${fd(d.out)}<br>${d.guests} guest${+d.guests > 1 ? 's' : ''}</p>
    <p class="tiny">This is a demo: no email was sent and no payment was taken.</p>
    <a class="btn-book wide" href="#mine" data-close-dlg>View my reservations</a></div>`;
  $('.done').focus();
  renderRooms(); renderMine();
});

// ---------- My reservations ----------
function renderMine() {
  const mine = bookings.filter(b => b.mine).sort((a, b) => b.at.localeCompare(a.at));
  $('#my-list').innerHTML = mine.length ? mine.map(b => { const r = ROOMS.find(x => x.id === b.room); return `
    <article class="res ${b.status}"><img src="${U(r.img, 300)}" alt="">
      <div><code>${b.code}</code><h3>${r.name}</h3><p>${fd(b.in)} → ${fd(b.out)} · ${b.guests} guest${b.guests > 1 ? 's' : ''} · ${rp(b.total)}${b.status === 'cancelled' ? ' · <b>Cancelled</b>' : ''}</p></div>
      ${b.status === 'confirmed' && b.in >= today ? `<button class="cancel" data-cancel="${b.code}">Cancel</button>` : '<span></span>'}
    </article>`; }).join('') : '<p class="my-empty">No reservations yet. Choose a room above to make one.</p>';
}
$('#my-list').addEventListener('click', e => {
  const b = e.target.closest('[data-cancel]'); if (!b) return;
  if (!confirm('Cancel this reservation?')) return;
  bookings.find(x => x.code === b.dataset.cancel).status = 'cancelled';
  save(); renderMine(); renderRooms();
});

// ---------- UI ----------
document.addEventListener('click', e => {
  const b = e.target.closest('[data-book]'); if (b) return openBooking(b.dataset.book);
  if (e.target.closest('[data-open-booking]')) openBooking();
  if (e.target.closest('[data-close-dlg]')) dlg.close();
});
const head = $('#head');
const onScroll = () => head.classList.toggle('solid', scrollY > innerHeight * .75);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
function observe() { document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el)); }

renderRooms(); renderMine(); observe();
