"use strict";
/* Beijing Smart Tour — course prototype. Hash-routed single-page site.
   All state lives in memory; no backend, no real bookings or payments. */

const state = {
  destination: "Beijing, China",
  startDate: "2026-10-15",
  endDate: "2026-10-17",
  adults: 1, children: 1, seniors: 1,
  needs: new Set(["Step-free access", "Frequent rests", "Low walking / day"]),
  interests: new Set(["Culture & history", "Food"]),
  maxKm: 3.5,
  routeId: "balanced",
  insurance: true,
  rating: 5,
  reviewSubmitted: false,
  completed: false,
};

const ROUTES = [
  { id:"comfort", name:"Comfort Route", tagline:"Slowest pace, most rests", km:2.4,
    rests:"Every 30 min", stepFree:"★★★★★", price:2480, cls:"route-comfort", badge:"Most comfortable",
    highlights:["Forbidden City step-free route","Temple of Heaven morning visit","Private car between sights"] },
  { id:"balanced", name:"Balanced Culture Route", tagline:"Culture with gentle pacing", km:3.2,
    rests:"Every 45 min", stepFree:"★★★★☆", price:1960, cls:"route-balanced", badge:"Recommended for your family",
    highlights:["Forbidden City + hutong walk","National Museum highlights","Bilingual family guide"] },
  { id:"budget", name:"Budget-Smart Route", tagline:"Best value, still step-free", km:3.5,
    rests:"Every 45 min", stepFree:"★★★★☆", price:1380, cls:"route-budget", badge:"Best value",
    highlights:["Metro with lift stations","Free museum entries","Group guide, small group"] },
];

const NEEDS = ["Step-free access","Frequent rests","Baby changing","Wheelchair friendly","Low walking / day","Quiet places"];
const INTERESTS = ["Culture & history","Food","Nature & parks","Museums","Shopping","Family activities"];
const BOOKING_CODE = "BST-2026-1047";
const INSURANCE_PRICE = 96;

const route = () => ROUTES.find(r => r.id === state.routeId) || ROUTES[1];
const money = n => "¥" + n.toLocaleString("en-US");
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const travellers = () => state.adults + state.children + state.seniors;
function tripDays(){
  const d = (new Date(state.endDate) - new Date(state.startDate)) / 86400000 + 1;
  return Number.isFinite(d) && d > 0 ? Math.round(d) : 3;
}
function fmtDate(iso){
  const d = new Date(iso + "T00:00:00");
  return isNaN(d) ? iso : d.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
}
const BREAKDOWNS = {
  comfort:  [["Attraction tickets",560],["Guide Chen Wei (2 days)",1350],
             ["Family lunch reservation",240],["Private car between sights",270],["Service fee",60]],
  balanced: [["Attraction tickets",420],["Guide Chen Wei (2 days)",900],
             ["Family lunch reservation",180],["Step-free transfers",400],["Service fee",60]],
  budget:   [["Attraction tickets",300],["Group guide (small group)",720],
             ["Family lunch reservation",150],["Metro with lift stations",150],["Service fee",60]],
};
function priceBreakdown(){
  const items = BREAKDOWNS[state.routeId].map(i => [...i]);
  if (state.insurance) items.push(["Emergency travel insurance", INSURANCE_PRICE]);
  return { items, total: items.reduce((s,i) => s + i[1], 0) };
}
const chips = (list, setName) => `<div class="chip-row" role="group">` + list.map(label =>
  `<button type="button" class="chip" data-chip="${setName}" data-value="${esc(label)}"
     aria-pressed="${state[setName].has(label)}">${state[setName].has(label) ? "✓ " : ""}${esc(label)}</button>`).join("") + `</div>`;
const head = (eye, title, sub) =>
  `<p class="eyebrow">${eye}</p><h1>${title}</h1><p class="lede">${sub}</p>`;
const PHOTOS = window.PHOTOS || {};
const photo = (key, alt, caption, style="") =>
  `<figure class="photo-panel" style="${style}">
     <img src="${PHOTOS[key] || ""}" alt="${esc(alt)}" loading="lazy">
     <figcaption>${esc(caption)}</figcaption>
   </figure>`;

/* ---------- Views ---------- */
function viewHome(){
  return `
  <section class="hero"><div class="hero-inner">
    <div>
      <p class="eyebrow">Accessible AI travel planning</p>
      <h1>Beijing, at your family&rsquo;s pace</h1>
      <p class="lede">A calm, step-free itinerary for grandparents, parents and children —
        planned by AI, checked by verified local guides.</p>
      <div class="cta-row">
        <a class="btn btn-primary" href="#/planner">Plan my Beijing trip</a>
        <a class="btn btn-ghost" style="color:#fff;border-color:#fff" href="#/about">How accessibility works</a>
      </div>
      <p class="small" style="color:var(--mint)">No account needed to preview your routes.</p>
    </div>
    ${photo("forbidden-city",
      "The Forbidden City in Beijing, golden roofs and red walls seen from Jingshan hill",
      "Forbidden City — step-free entrance")}
  </div></section>

  <div class="wrap">
    <div class="trust-strip">
      ${[["✓ Verified local guides","Licence and identity checked before you book"],
         ["♿ Step-free routes","Ramps, lifts and rest points on every plan"],
         ["🔒 Secure escrow payment","Funds released only after your tour"]]
        .map(t => `<article class="card"><h3>${t[0]}</h3><p class="muted">${t[1]}</p></article>`).join("")}
    </div>

    <section class="block" aria-labelledby="how">
      <h2 id="how">How it works</h2>
      <div class="grid grid-3">
        ${[["Tell us your needs","Dates, ages, walking comfort and interests — in plain language."],
           ["Choose from 3 routes","Comfort, culture or budget. Never more than three choices."],
           ["Travel with support","Verified guide, AR navigation and live help in your language."]]
          .map((s,i) => `<article class="card-flat"><div class="step-num" aria-hidden="true">${i+1}</div>
            <h3>${s[0]}</h3><p class="muted">${s[1]}</p></article>`).join("")}
      </div>
    </section>

    <section class="block" aria-labelledby="featured">
      <h2 id="featured">Featured accessible experiences</h2>
      <div class="grid grid-3">
        ${[["Forbidden City","Step-free route • 2.1 km","forbidden-city",
             "The Forbidden City's golden roofs and red walls in Beijing"],
           ["Temple of Heaven","Morning tai chi • shaded rests","temple-of-heaven",
             "Hall of Prayer for Good Harvests at the Temple of Heaven"],
           ["Summer Palace","Lakeside, low-effort loop","summer-palace",
             "Tower of Buddhist Incense above Kunming Lake at the Summer Palace"]]
          .map(e => `<article class="card" style="padding:0;overflow:hidden">
            ${photo(e[2], e[3], e[0], "min-height:190px;border-radius:0;box-shadow:none;margin:0")}
            <div style="padding:22px 26px"><h3>${e[0]}</h3><p class="muted">${e[1]}</p></div></article>`).join("")}
      </div>
      <div class="cta-row"><a class="btn btn-teal" href="#/planner">Start with the AI Planner</a></div>
    </section>
  </div>`;
}

function stepper(key, label, sub){
  return `<div>
    <span class="field-label" id="lbl-${key}">${label}</span>
    <div class="stepper" role="group" aria-labelledby="lbl-${key}">
      <span class="who"><b>${label.split(" ")[0]}</b><span>${sub}</span></span>
      <button type="button" data-step="${key}" data-delta="-1" aria-label="Remove one ${label.toLowerCase()}">−</button>
      <output id="out-${key}" aria-live="polite">${state[key]}</output>
      <button type="button" data-step="${key}" data-delta="1" aria-label="Add one ${label.toLowerCase()}">+</button>
    </div></div>`;
}

function viewPlanner(){
  return `<div class="wrap">
    ${head("AI Planner","Tell us about your family",
      "Maria Lindqvist, 38, from Stockholm — travelling with her mother (68) and daughter (6). We will keep every day under 3.5 km.")}
    <div class="split">
      <form class="card" id="planner-form">
        <div class="form-grid">
          <div><label class="field-label" for="destination">Destination</label>
            <input type="text" id="destination" value="${esc(state.destination)}"></div>
          <div><label class="field-label" for="days-readout">Trip length</label>
            <input type="text" id="days-readout" value="${tripDays()} days" readonly aria-readonly="true"></div>
          <div><label class="field-label" for="start">Arrival</label>
            <input type="date" id="start" value="${state.startDate}"></div>
          <div><label class="field-label" for="end">Departure</label>
            <input type="date" id="end" value="${state.endDate}"></div>
        </div>
        <fieldset><legend>Travellers</legend>
          <div class="form-grid">
            ${stepper("adults","Adults","Age 18–64")}
            ${stepper("children","Children","Our example: age 6")}
            ${stepper("seniors","Seniors","Our example: age 68")}
          </div>
        </fieldset>
        <fieldset><legend>Accessibility needs</legend>${chips(NEEDS,"needs")}</fieldset>
        <fieldset><legend>Interests</legend>${chips(INTERESTS,"interests")}</fieldset>
        <fieldset><legend>Maximum walking per day</legend>
          <label class="field-label" for="km">Gentle pace — drag to adjust (maximum 3.5 km)</label>
          <input type="range" id="km" min="1" max="3.5" step="0.1" value="${state.maxKm}"
            aria-describedby="km-out">
          <p class="range-readout" id="km-out">${state.maxKm.toFixed(1)} km / day</p>
        </fieldset>
        <button class="btn btn-primary btn-block" type="submit">Create my 3 route options</button>
        <p class="small muted center">Free preview. No payment or account needed yet.</p>
      </form>
      <aside>
        <div class="panel-teal">
          <h2>Your comfort promise</h2>
          <ul class="checks">
            <li>Every route ≤ 3.5 km walking per day</li>
            <li>Rest stop at least every 45 minutes</li>
            <li>Step-free entrances checked in advance</li>
            <li>Toilets and baby-changing marked</li>
            <li>Prices shown before you book</li>
          </ul>
        </div>
        <div class="panel-sand" style="margin-top:24px">
          <p style="margin-top:0">“We saw the Forbidden City without rushing my mother.
            The rest stops made all the difference.”</p>
          <p class="small muted">— Family story, Stockholm</p>
          <p class="small">Languages: English, Svenska, 中文 and 9 more.</p>
          <a class="btn btn-ghost" href="#/about">Talk to a human planner</a>
        </div>
      </aside>
    </div>
  </div>`;
}

function viewRoutes(){
  const needs = [...state.needs].slice(0,3).join(" • ") || "Gentle pace";
  return `<div class="wrap">
    ${head("Route options","Choose the pace that fits",
      `Only three options, so the choice stays easy. For ${travellers()} travellers,
       ${fmtDate(state.startDate)} – ${fmtDate(state.endDate)} (${tripDays()} days) • ${esc(needs)} •
       maximum ${state.maxKm.toFixed(1)} km walking per day.`)}
    <div class="grid grid-3">
      ${ROUTES.map(r => `<article class="card route-card">
        <div class="route-head ${r.cls}">
          <span class="badge">${r.badge}</span>
          <h3 style="margin-top:12px">${r.name}</h3><p>${r.tagline}</p>
        </div>
        <div class="route-body">
          <dl style="margin:0">
            <div class="kv"><dt>Walking</dt><dd>${r.km.toFixed(1)} km / day</dd></div>
            <div class="kv"><dt>Rest stops</dt><dd>${r.rests}</dd></div>
            <div class="kv"><dt>Step-free rating</dt><dd aria-label="Step-free rating ${r.stepFree}">${r.stepFree}</dd></div>
          </dl>
          <h3 style="margin-top:18px">Highlights</h3>
          <ul class="checks">${r.highlights.map(h => `<li>${h}</li>`).join("")}</ul>
          <p class="muted" style="margin-bottom:2px">Estimated total</p>
          <p class="price" style="margin:0 0 18px">${money(r.price)}</p>
          <button type="button" class="btn btn-primary btn-block" data-route="${r.id}">View this itinerary</button>
        </div></article>`).join("")}
    </div>
    <div class="notice">♿ Comfort guarantee: if a step-free entrance is closed on the day,
      your guide reroutes you and the escrow payment stays protected.</div>
    <div class="cta-row"><a class="btn btn-ghost" href="#/planner">Adjust my needs</a></div>
  </div>`;
}

const DAYS = [
  ["Day 1 — Forbidden City, gently","2.1 km",[
    ["09:00","Step-free entrance, Meridian Gate"],
    ["10:30","Rest & toilets, Hall of Supreme Harmony"],
    ["12:00","Lunch nearby, quiet family restaurant"],
    ["14:00","Return to hotel, free afternoon"]]],
  ["Day 2 — Temple of Heaven & hutongs","2.8 km",[
    ["09:30","Morning tai chi with local seniors"],
    ["11:00","Shaded rest, Echo Wall garden"],
    ["13:00","Hutong rickshaw, no walking needed"],
    ["15:30","Tea house, early finish"]]],
  ["Day 3 — Museum morning","1.6 km",[
    ["10:00","National Museum, lift entrance"],
    ["11:30","Children’s discovery corner"],
    ["12:30","Farewell lunch, guide handover"]]],
];

function viewItinerary(){
  const r = route();
  return `<div class="wrap">
    ${head("Itinerary detail", r.name,
      `${fmtDate(state.startDate)} – ${fmtDate(state.endDate)} • Maria (38), mother (68), daughter (6) •
       maximum ${r.km.toFixed(1)} km walking per day`)}
    <div class="split">
      <div class="grid">
        ${DAYS.map(d => `<article class="card">
          <div class="day-head"><h2 style="font-size:25px;margin:0">${d[0]}</h2>
            <span class="chip chip-static" aria-label="Walking distance ${d[1]}">🚶 ${d[1]}</span></div>
          <ol class="timeline">${d[2].map(t =>
            `<li><time>${t[0]}</time><span>${t[1]}</span></li>`).join("")}</ol>
        </article>`).join("")}
      </div>
      <aside>
        ${photo("hutong",
          "A quiet old Beijing hutong lane with bicycles and local residents",
          "Old Beijing hutong lanes near your route", "min-height:240px;margin:0")}
        <div class="card" style="margin-top:24px">
          <h3>Good to know</h3>
          <ul class="checks">
            <li>Rest points and toilets marked</li>
            <li>Baby-changing at every main stop</li>
            <li>Weather: 18°C, light jacket advised</li>
            <li>Guide meets you at the hotel lobby</li>
          </ul>
          <div class="kv total"><dt>Route total</dt><dd>${money(r.price)}</dd></div>
          <a class="btn btn-primary btn-block" href="#/booking" style="margin-top:16px">Book tickets &amp; guide</a>
          <a class="btn btn-ghost btn-block" href="#/planner" style="margin-top:12px">Adjust my needs</a>
        </div>
      </aside>
    </div>
  </div>`;
}

function summaryPanel(ctaHref, ctaLabel){
  const { items, total } = priceBreakdown();
  return `<aside class="panel-teal" aria-label="Booking summary">
    <h2>Booking summary</h2>
    <p>${route().name}<br>${fmtDate(state.startDate)} – ${fmtDate(state.endDate)} • ${travellers()} travellers</p>
    <dl style="margin:0">
      ${items.map(i => `<div class="kv" style="border-color:rgba(255,255,255,.25)">
        <dt style="color:var(--mint)">${i[0]}</dt><dd style="color:#fff">${money(i[1])}</dd></div>`).join("")}
      <div class="kv total"><dt style="color:#fff">Total</dt><dd style="color:#fff">${money(total)}</dd></div>
    </dl>
    <p class="small">You pay into secure escrow, not directly to providers.</p>
    <a class="btn btn-primary btn-block" href="${ctaHref}">${ctaLabel}</a>
  </aside>`;
}

function viewBooking(){
  const items = [
    ["Forbidden City tickets","15 Oct • 09:00 • step-free entrance","Official scenic-area partner","¥420"],
    ["Chen Wei — bilingual guide","English / Svenska basics • family specialist","Licensed guide • ★ 4.9 (312 reviews)","¥900"],
    ["Family lunch reservation","Quiet table, high chair, near exit","Verified restaurant • ★ 4.8","¥180"],
  ];
  return `<div class="wrap">
    ${head("Booking","Tickets & local services",
      "Everything is reserved in one place. Check each provider before you pay.")}
    <div class="split">
      <div class="grid">
        ${items.map((it,i) => `<article class="card provider">
          <div class="avatar" aria-hidden="true">${["🏯","🧭","🍜"][i]}</div>
          <div class="grow">
            <h3>${it[0]}</h3>
            <p class="muted" style="margin:4px 0">${it[1]}</p>
            <span class="chip chip-static">✓ ${it[2]}</span>
            <div class="cta-row" style="margin:18px 0 0">
              <button type="button" class="btn btn-ghost btn-small" data-open-verify>Check provider credentials</button>
            </div>
          </div>
          <p class="price" style="font-size:24px;margin:0">${it[3]}</p>
        </article>`).join("")}
        <div class="cta-row"><a class="btn btn-ghost" href="#/itinerary">Back to itinerary</a></div>
      </div>
      ${summaryPanel("#/wallet","Continue to secure payment")}
    </div>
  </div>`;
}

function verifyModal(){
  return `<div class="modal-backdrop" data-close-verify>
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="verify-title">
      <div class="close-row">
        <div><p class="eyebrow" style="margin-top:0">Provider verification</p>
        <h2 id="verify-title">Chen Wei</h2></div>
        <button type="button" class="modal-close" data-close-verify aria-label="Close verification dialog">×</button>
      </div>
      <div class="provider">
        <div class="avatar" aria-hidden="true">CW</div>
        <div class="grow">
          <p style="margin-top:0">Bilingual family guide • English / Svenska basics<br>
          <span class="muted">★ 4.9 from 312 family reviews</span></p>
          <div class="chip-row">
            <span class="chip chip-static">✓ Licence verified</span>
            <span class="chip chip-static">✓ Identity checked</span>
          </div>
        </div>
      </div>
      <ul class="checks">
        <li>Beijing tour-guide licence checked against the official register</li>
        <li>Identity and photo verified in person</li>
        <li>Step-free route training completed</li>
        <li>Free cancellation until 24 hours before the tour</li>
      </ul>
      <blockquote class="panel-sand" style="margin:20px 0">
        “Chen Wei knew every lift, ramp and quiet toilet. My mother never felt rushed.”
        <footer class="small muted">— Recent family review</footer>
      </blockquote>
      <a class="btn btn-primary btn-block" href="#/wallet">Continue to secure payment</a>
      <button type="button" class="btn btn-ghost btn-block" data-close-verify style="margin-top:12px">Back to booking</button>
    </div>
  </div>`;
}

function viewWallet(){
  const { total } = priceBreakdown();
  return `<div class="wrap">
    ${head("Wallet, escrow & insurance","Pay safely, release later",
      "Your money is held safely and released to providers only after your tour is completed.")}
    <div class="split">
      <div class="grid">
        <article class="card">
          <h2>How escrow protects you</h2>
          <div class="grid grid-3" style="gap:18px">
            ${[["1","You confirm","Funds are held in escrow — providers cannot take them yet."],
               ["2","You travel","Guide, tickets and lunch happen as planned."],
               ["3","You approve","After completion, funds are released. Disputes freeze payment."]]
              .map(s => `<div><div class="step-num" aria-hidden="true">${s[0]}</div>
                <h3>${s[1]}</h3><p class="muted">${s[2]}</p></div>`).join("")}
          </div>
        </article>
        <article class="card">
          <div class="switch-row">
            <div>
              <h2 id="ins-title">Emergency travel insurance</h2>
              <p class="muted">Medical help, trip interruption and lost documents —
                decision on claims within 48 hours. Covers all ${travellers()} travellers for ${money(INSURANCE_PRICE)}.</p>
            </div>
            <span class="switch">
              <input type="checkbox" id="insurance" ${state.insurance ? "checked" : ""}
                aria-labelledby="ins-title">
              <span class="track" aria-hidden="true"></span>
            </span>
          </div>
          <p class="small muted" id="ins-note">${state.insurance
            ? "Insurance is on — included in the total." : "Insurance is off — you can add it before the tour."}</p>
        </article>
        <div class="notice">No hidden fees. The total you see is the total held in escrow:
          <strong>${money(total)}</strong>. This is a course prototype — no real payment is taken.</div>
      </div>
      ${summaryPanel("#/confirmation","Confirm and hold funds safely")}
    </div>
  </div>`;
}

function viewConfirmation(){
  const { total } = priceBreakdown();
  return `<div class="wrap">
    <div class="card center" style="max-width:820px;margin:48px auto 0">
      <div class="success-mark" aria-hidden="true">✓</div>
      <p class="eyebrow" style="margin-top:0">Order confirmation</p>
      <h1>You&rsquo;re booked, Maria</h1>
      <p class="lede" style="margin-inline:auto">${route().name} • ${fmtDate(state.startDate)} – ${fmtDate(state.endDate)}<br>
        ${money(total)} held safely in escrow${state.insurance ? " • insurance included" : ""}</p>
      <p class="muted" style="margin-bottom:0">Booking code</p>
      <p class="booking-code" style="margin:4px 0">${BOOKING_CODE}</p>
      <div class="qr" role="img" aria-label="QR code placeholder for booking ${BOOKING_CODE}"><span>QR placeholder</span></div>
      <dl style="text-align:left;max-width:560px;margin:24px auto">
        <div class="kv"><dt>Meeting point</dt><dd>Hotel lobby, 08:40 on Day 1</dd></div>
        <div class="kv"><dt>Your guide</dt><dd>Chen Wei — messages in English</dd></div>
        <div class="kv"><dt>First entry</dt><dd>Forbidden City, step-free entrance 09:00</dd></div>
      </dl>
      <div class="cta-row" style="justify-content:center">
        <a class="btn btn-primary" href="#/trips">Add to My Trips</a>
        <button type="button" class="btn btn-ghost" id="download-itinerary">Download itinerary</button>
        <a class="btn btn-ghost" href="#/support">Get support</a>
      </div>
    </div>
  </div>`;
}

function viewTrips(){
  const today = [["08:40","Meet Chen Wei in the hotel lobby"],
    ["09:00","Forbidden City, step-free entrance"],
    ["10:30","Rest & toilets — Hall of Supreme Harmony"],
    ["12:00","Family lunch, quiet table reserved"],
    ["14:00","Back to hotel, free afternoon"]];
  return `<div class="wrap">
    ${head("My Trips","Beijing with mother & daughter",
      `${fmtDate(state.startDate)} – ${fmtDate(state.endDate)} • Booking ${BOOKING_CODE} • Guide Chen Wei • ${route().name}`)}
    <div class="split">
      <article class="card">
        <div class="day-head"><h2 style="margin:0">Today — Day 1</h2>
          <span class="chip chip-static">🚶 2.1 km total</span></div>
        <ol class="timeline">${today.map(t =>
          `<li><time>${t[0]}</time><span>${t[1]}</span></li>`).join("")}</ol>
        <div class="cta-row">
          <a class="btn btn-primary" href="#/complete">Confirm day completed</a>
          <a class="btn btn-ghost" href="#/support">Change or cancel</a>
        </div>
      </article>
      <aside class="grid">
        <div class="panel-teal">
          <h2>AR navigation</h2>
          <p>Step-free directions with rest stops, in your language.</p>
          <ul class="checks">
            <li>Next rest stop: 180 m ahead</li>
            <li>Nearest accessible toilet: 240 m</li>
            <li>Guide is 5 minutes away</li>
          </ul>
          <button type="button" class="btn btn-primary btn-block" id="ar-start">Start AR navigation</button>
          <p class="small" id="ar-note" aria-live="polite"></p>
        </div>
        <div class="card">
          <h3>Live help in English</h3>
          <p class="muted">A human planner answers within minutes, 07:00–22:00.</p>
          <a class="btn btn-teal btn-block" href="#/support">Message live help</a>
        </div>
      </aside>
    </div>
  </div>`;
}

function viewComplete(){
  const { items, total } = priceBreakdown();
  return `<div class="wrap">
    ${head("Trip complete","Thank you, Maria",
      "Confirm completion to release the escrow payment to your providers.")}
    <div class="split">
      <div class="grid">
        <article class="card">
          <h2>Escrow settlement record</h2>
          <dl style="margin:0">
            ${items.map(i => `<div class="kv"><dt>${i[0]}</dt>
              <dd>${money(i[1])} — ${state.completed ? "Released ✓" : "Held"}</dd></div>`).join("")}
            <div class="kv total"><dt>Total settled</dt><dd>${money(total)}</dd></div>
          </dl>
          ${state.completed
            ? `<p class="notice" style="margin-bottom:0">✓ Completion confirmed — escrow released to your providers.</p>`
            : `<button type="button" class="btn btn-primary btn-block" id="confirm-complete" style="margin-top:18px">
                 Confirm completion &amp; release payment</button>`}
        </article>
        <article class="card">
          <h2>How was your trip?</h2>
          <div class="stars" role="radiogroup" aria-label="Star rating">
            ${[1,2,3,4,5].map(n => `<button type="button" role="radio" data-star="${n}"
              aria-checked="${state.rating >= n}" aria-label="${n} star${n>1?"s":""}">★</button>`).join("")}
          </div>
          <p class="muted" id="rating-note" aria-live="polite">Your rating: ${state.rating} of 5</p>
          <label class="field-label" for="review">Your review</label>
          <textarea class="input" id="review" rows="3">Gentle pace, wonderful guide. My mother felt safe every day.</textarea>
          <div class="cta-row">
            <button type="button" class="btn btn-teal" id="submit-review" ${state.reviewSubmitted ? "disabled" : ""}>
              ${state.reviewSubmitted ? "Review submitted ✓" : "Submit review"}</button>
            <a class="btn btn-ghost" href="#/planner">Plan another trip</a>
          </div>
        </article>
      </div>
      <aside>
        <div class="poster" role="img" aria-label="Travel poster: Beijing at our family's pace, October 2026">
          <p class="badge">Travel poster</p>
          <p class="big">Beijing<br>at our family&rsquo;s pace</p>
          <p>Maria • Mother • Daughter<br>October 2026</p>
        </div>
        <button type="button" class="btn btn-primary btn-block" id="share-poster" style="margin-top:20px">Share your travel poster</button>
        <p class="small muted center" id="share-note" aria-live="polite"></p>
      </aside>
    </div>
  </div>`;
}

function viewSupport(){
  const steps = [["Request received","15 Oct, 16:20",true],
    ["Provider response","Within 24 hours",true],
    ["Decision","Within 48 hours",false],
    ["Refund to your card","3–5 working days",false]];
  return `<div class="wrap">
    ${head("Support","We are here, in your language",
      "Cancel, dispute, refund or report — with clear timelines, no phone queues.")}
    <div class="grid grid-2">
      ${[["Cancel booking","Free until 24 hours before the tour","Start cancellation"],
         ["Open a dispute","Escrow stays frozen while we review","Open a dispute"],
         ["Insurance claim","Decision within 48 hours","File a claim"],
         ["Report a problem","Safety reports reviewed within 4 hours","Report now"]]
        .map((o,i) => `<article class="card"><h2 style="font-size:24px">${o[0]}</h2>
          <p class="muted">${o[1]}</p>
          <button type="button" class="btn ${i===1 ? "btn-primary" : "btn-ghost"}" data-support="${o[0]}">${o[2]}</button>
        </article>`).join("")}
    </div>
    <p class="notice" id="support-note" aria-live="polite" hidden></p>
    <section class="card" style="margin-top:28px" aria-labelledby="refund-title">
      <h2 id="refund-title">Your refund status — ${BOOKING_CODE}</h2>
      <ol class="tracker">
        ${steps.map((s,i) => `<li class="${s[2] ? "done" : ""}">
          <span class="dot" aria-hidden="true">${s[2] ? "✓" : i+1}</span>
          <b>${s[0]}</b><span class="small">${s[1]}</span></li>`).join("")}
      </ol>
      <p class="muted">Escrow stays frozen until the decision, so your money cannot disappear
        while a dispute is open.</p>
    </section>
  </div>`;
}

function viewAbout(){
  return `<div class="wrap">
    ${head("About & accessibility","Checked, not just claimed",
      "Accessibility information is verified before it reaches your itinerary — entrances, lifts, toilets and rest points included.")}
    ${photo("great-wall",
      "The Mutianyu section of the Great Wall winding over green mountains",
      "Mutianyu Great Wall — cable car up, gentle section chosen for your family",
      "min-height:300px;margin:0 0 28px")}
    <div class="grid grid-3">
      ${[["How we verify","Guides confirm step-free entrances in advance; closures trigger a reroute and escrow stays protected."],
         ["Languages","English, Svenska, 中文 and 9 more — planner, guide messages and live help included."],
         ["Family first","Routes are built for three generations travelling together: seniors, parents and children."]]
        .map(c => `<article class="card"><h3>${c[0]}</h3><p class="muted">${c[1]}</p></article>`).join("")}
    </div>
    <section class="block split">
      <article class="card">
        <h2>Our accessibility principles</h2>
        <ul class="checks">
          <li>Maximum 3.5 km walking per day, shown before you book</li>
          <li>Rest stop at least every 45 minutes</li>
          <li>Toilets and baby-changing marked on every route</li>
          <li>Large, readable type and high contrast everywhere</li>
          <li>Never more than three route choices</li>
        </ul>
      </article>
      <aside class="panel-teal">
        <h2>Talk to a human planner</h2>
        <p>Questions about wheelchairs, medication timing or a quieter route?
           A planner replies in your language.</p>
        <a class="btn btn-primary btn-block" href="#/support">Contact support</a>
        <a class="btn btn-ghost btn-block" style="color:#fff;border-color:#fff;margin-top:12px" href="#/planner">Plan my Beijing trip</a>
      </aside>
    </section>
    <p class="small muted" style="margin-top:36px">Beijing Smart Tour is a Product Design Course
      prototype by li jiahao (Web design + AI agent design). No real bookings or payments are processed.</p>
  </div>`;
}

/* ---------- Router ---------- */
const VIEWS = {
  home: viewHome, planner: viewPlanner, routes: viewRoutes, itinerary: viewItinerary,
  booking: viewBooking, wallet: viewWallet, confirmation: viewConfirmation,
  trips: viewTrips, complete: viewComplete, support: viewSupport, about: viewAbout,
};
const TITLES = { home:"Home", planner:"AI Planner", routes:"Route options", itinerary:"Itinerary detail",
  booking:"Booking", verify:"Provider verification", wallet:"Wallet, escrow & insurance",
  confirmation:"Order confirmation", trips:"My Trips", complete:"Trip complete",
  support:"Support", about:"About & Accessibility" };

function currentRoute(){
  const name = (location.hash.replace(/^#\/?/, "") || "home").split("?")[0];
  return TITLES[name] ? name : "home";
}
function render(){
  const name = currentRoute();
  const viewName = name === "verify" ? "booking" : name;
  document.getElementById("app").innerHTML = VIEWS[viewName]();
  document.title = TITLES[name] + " — Beijing Smart Tour";
  document.querySelectorAll("[data-nav]").forEach(a =>
    a.toggleAttribute("aria-current", false) ||
    (a.dataset.nav === viewName ? a.setAttribute("aria-current","page") : a.removeAttribute("aria-current")));
  document.getElementById("modal-root").innerHTML = name === "verify" ? verifyModal() : "";
  if (name === "verify"){
    const close = document.querySelector(".modal-close");
    if (close) close.focus();
  }
  window.scrollTo(0, 0);
}
function rerenderKeepScroll(){
  const y = window.scrollY;
  const name = currentRoute();
  document.getElementById("app").innerHTML = VIEWS[name === "verify" ? "booking" : name]();
  window.scrollTo(0, y);
}

/* ---------- Interactions ---------- */
document.addEventListener("click", e => {
  const chip = e.target.closest("[data-chip]");
  if (chip){
    const set = state[chip.dataset.chip], value = chip.dataset.value;
    set.has(value) ? set.delete(value) : set.add(value);
    chip.setAttribute("aria-pressed", set.has(value));
    chip.textContent = (set.has(value) ? "✓ " : "") + value;
    return;
  }
  const step = e.target.closest("[data-step]");
  if (step){
    const key = step.dataset.step;
    state[key] = Math.min(9, Math.max(key === "adults" ? 1 : 0, state[key] + Number(step.dataset.delta)));
    document.getElementById("out-" + key).textContent = state[key];
    return;
  }
  const routeBtn = e.target.closest("[data-route]");
  if (routeBtn){ state.routeId = routeBtn.dataset.route; location.hash = "#/itinerary"; return; }
  if (e.target.closest("[data-open-verify]")){ location.hash = "#/verify"; return; }
  if (e.target.closest("[data-close-verify]") &&
      (e.target.hasAttribute("data-close-verify") || e.target.closest("button[data-close-verify]"))){
    location.hash = "#/booking"; return;
  }
  const star = e.target.closest("[data-star]");
  if (star){
    state.rating = Number(star.dataset.star);
    document.querySelectorAll("[data-star]").forEach(b =>
      b.setAttribute("aria-checked", Number(b.dataset.star) <= state.rating));
    document.getElementById("rating-note").textContent = "Your rating: " + state.rating + " of 5";
    return;
  }
  if (e.target.id === "confirm-complete"){ state.completed = true; rerenderKeepScroll(); return; }
  if (e.target.id === "submit-review"){ state.reviewSubmitted = true; rerenderKeepScroll(); return; }
  if (e.target.id === "share-poster"){
    document.getElementById("share-note").textContent =
      "Poster link ready to share (prototype — nothing was posted)."; return;
  }
  if (e.target.id === "ar-start"){
    document.getElementById("ar-note").textContent =
      "AR preview: next rest stop 180 m ahead, step-free path highlighted."; return;
  }
  const support = e.target.closest("[data-support]");
  if (support){
    const note = document.getElementById("support-note");
    note.hidden = false;
    note.textContent = support.dataset.support + " started for booking " + BOOKING_CODE +
      " — we will reply in English within the timeline shown below.";
    note.scrollIntoView({ behavior:"smooth", block:"center" });
    return;
  }
  if (e.target.id === "download-itinerary"){
    const text = ["Beijing Smart Tour — " + route().name,
      fmtDate(state.startDate) + " – " + fmtDate(state.endDate),
      "Booking " + BOOKING_CODE + " • Guide Chen Wei", "",
      ...DAYS.flatMap(d => [d[0] + " (" + d[1] + ")", ...d[2].map(t => "  " + t[0] + "  " + t[1]), ""])
    ].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type:"text/plain" }));
    a.download = "beijing-smart-tour-itinerary.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  }
});

document.addEventListener("change", e => {
  if (e.target.id === "insurance"){ state.insurance = e.target.checked; rerenderKeepScroll(); }
  if (e.target.id === "lang"){
    e.target.setAttribute("aria-label", "Language: " + e.target.selectedOptions[0].text +
      " (prototype keeps English copy)");
  }
});
document.addEventListener("input", e => {
  if (e.target.id === "km"){
    state.maxKm = Number(e.target.value);
    document.getElementById("km-out").textContent = state.maxKm.toFixed(1) + " km / day";
  }
  if (e.target.id === "start" || e.target.id === "end"){
    state[e.target.id === "start" ? "startDate" : "endDate"] = e.target.value;
    const days = document.getElementById("days-readout");
    if (days) days.value = tripDays() + " days";
  }
  if (e.target.id === "destination") state.destination = e.target.value;
});
document.addEventListener("submit", e => {
  if (e.target.id === "planner-form"){ e.preventDefault(); location.hash = "#/routes"; }
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && currentRoute() === "verify") location.hash = "#/booking";
});
window.addEventListener("hashchange", render);
render();
