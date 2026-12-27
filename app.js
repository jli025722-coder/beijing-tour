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
  return isNaN(d) ? iso : d.toLocaleDateString(LANG==="zh"?"zh-CN":LANG==="ru"?"ru-RU":"en-GB",{day:"numeric",month:"short",year:"numeric"});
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
      "The Great Wall winding over green mountains near Beijing",
      "Great Wall — cable car up, gentle section chosen for your family",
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


/* ---------- i18n: English / 中文 / Русский ---------- */
let LANG = "en";
try { LANG = localStorage.getItem("bst-lang") || "en"; } catch (e) {}
if (!["en","zh","ru"].includes(LANG)) LANG = "en";
const I18N = {
"Skip to main content":["跳到主要内容","Перейти к основному содержанию"],
"Main navigation":["主导航","Основная навигация"],
"Footer navigation":["页脚导航","Навигация в подвале"],
">Home<":[">首页<",">Главная<"],
">AI Planner<":[">AI 规划<",">ИИ-планировщик<"],
">My Trips<":[">我的行程<",">Мои поездки<"],
">Support<":[">支持<",">Поддержка<"],
"Language":["语言","Язык"],
"Plan my trip":["规划我的旅行","Спланировать поездку"],
"Accessible family travel • Verified local guides • Secure escrow payment":["无障碍家庭旅行 • 认证本地导游 • 安全托管付款","Доступные семейные путешествия • Проверенные местные гиды • Безопасная оплата через эскроу"],
"Course prototype — no real bookings or payments are processed.":["课程原型——不处理真实预订或付款。","Учебный прототип — реальные бронирования и платежи не обрабатываются."],
"Route options":["路线选项","Варианты маршрутов"],
"About &amp; Accessibility":["关于与无障碍","О нас и доступность"],
"About & Accessibility":["关于与无障碍","О нас и доступность"],
"Accessible AI travel planning":["无障碍 AI 旅行规划","Доступное планирование путешествий с ИИ"],
"Beijing, at your family&rsquo;s pace":["北京，按您家的节奏","Пекин в ритме вашей семьи"],
"A calm, step-free itinerary for grandparents, parents and children — planned by AI, checked by verified local guides.":["为祖辈、父母和孩子设计的从容无台阶行程——AI 规划，认证本地导游核查。","Спокойный маршрут без ступеней для бабушек, дедушек, родителей и детей — спланирован ИИ и проверен надёжными местными гидами."],
"Plan my Beijing trip":["规划我的北京之旅","Спланировать поездку в Пекин"],
"How accessibility works":["无障碍如何运作","Как работает доступность"],
"No account needed to preview your routes.":["预览路线无需注册账号。","Чтобы посмотреть маршруты, аккаунт не нужен."],
"The Forbidden City in Beijing, golden roofs and red walls seen from Jingshan hill":["北京故宫，从景山望去的金顶红墙","Запретный город в Пекине: золотые крыши и красные стены, вид с холма Цзиншань"],
"Forbidden City — step-free entrance":["故宫——无台阶入口","Запретный город — вход без ступеней"],
"✓ Verified local guides":["✓ 认证本地导游","✓ Проверенные местные гиды"],
"Licence and identity checked before you book":["预订前核查执照与身份","Лицензия и личность проверяются до бронирования"],
"♿ Step-free routes":["♿ 无台阶路线","♿ Маршруты без ступеней"],
"Ramps, lifts and rest points on every plan":["每条路线都有坡道、电梯和休息点","Пандусы, лифты и места отдыха в каждом маршруте"],
"🔒 Secure escrow payment":["🔒 安全托管付款","🔒 Безопасная оплата через эскроу"],
"Funds released only after your tour":["行程结束后才放款","Деньги переводятся только после экскурсии"],
"How it works":["如何运作","Как это работает"],
"Tell us your needs":["告诉我们您的需求","Расскажите о ваших потребностях"],
"Dates, ages, walking comfort and interests — in plain language.":["日期、年龄、步行舒适度和兴趣——用大白话就行。","Даты, возраст, комфортная ходьба и интересы — простыми словами."],
"Choose from 3 routes":["从 3 条路线中选择","Выберите из 3 маршрутов"],
"Comfort, culture or budget. Never more than three choices.":["舒适、文化或省钱，永远不超过三个选项。","Комфорт, культура или экономия. Никогда не больше трёх вариантов."],
"Travel with support":["全程有人支持","Путешествуйте с поддержкой"],
"Verified guide, AR navigation and live help in your language.":["认证导游、AR 导航和您的语言的在线帮助。","Проверенный гид, AR-навигация и живая помощь на вашем языке."],
"Featured accessible experiences":["精选无障碍体验","Избранные доступные впечатления"],
"Forbidden City":["故宫","Запретный город"],
"Step-free route • 2.1 km":["无台阶路线 • 2.1 公里","Маршрут без ступеней • 2,1 км"],
"The Forbidden City's golden roofs and red walls in Beijing":["北京故宫的金顶红墙","Золотые крыши и красные стены Запретного города в Пекине"],
"Temple of Heaven":["天坛","Храм Неба"],
"Morning tai chi • shaded rests":["晨间太极 • 林荫休息","Утреннее тайцзи • отдых в тени"],
"Hall of Prayer for Good Harvests at the Temple of Heaven":["天坛祈年殿","Зал молитвы о хорошем урожае в Храме Неба"],
"Summer Palace":["颐和园","Летний дворец"],
"Lakeside, low-effort loop":["湖边轻松环线","Лёгкий маршрут вдоль озера"],
"Tower of Buddhist Incense above Kunming Lake at the Summer Palace":["颐和园昆明湖畔的佛香阁","Башня буддийского благовония над озером Куньмин в Летнем дворце"],
"Start with the AI Planner":["从 AI 规划开始","Начать с ИИ-планировщика"],
"Tell us about your family":["介绍一下您的家人","Расскажите о вашей семье"],
"Maria Lindqvist, 38, from Stockholm — travelling with her mother (68) and daughter (6). We will keep every day under 3.5 km.":["Maria Lindqvist，38 岁，来自斯德哥尔摩——与母亲（68 岁）和女儿（6 岁）同行。我们保证每天步行不超过 3.5 公里。","Мария Линдквист, 38 лет, из Стокгольма — путешествует с мамой (68) и дочерью (6). Каждый день — не более 3,5 км пешком."],
"Destination":["目的地","Направление"],
"Beijing, China":["北京，中国","Пекин, Китай"],
"Trip length":["行程天数","Продолжительность"],
"Arrival":["到达日期","Дата прибытия"],
"Departure":["离开日期","Дата отъезда"],
"Travellers":["出行人","Путешественники"],
"Adults":["成人","Взрослые"],
"Age 18–64":["18–64 岁","Возраст 18–64"],
"Children":["儿童","Дети"],
"Our example: age 6":["示例：6 岁","В нашем примере: 6 лет"],
"Seniors":["长者","Пожилые"],
"Our example: age 68":["示例：68 岁","В нашем примере: 68 лет"],
"Accessibility needs":["无障碍需求","Потребности в доступности"],
"Step-free access":["无台阶通行","Доступ без ступеней"],
"Frequent rests":["经常休息","Частые остановки для отдыха"],
"Baby changing":["婴儿护理台","Пеленальные комнаты"],
"Wheelchair friendly":["轮椅友好","Удобно для колясок"],
"Low walking / day":["每天少走路","Мало ходьбы в день"],
"Quiet places":["安静场所","Тихие места"],
"Interests":["兴趣","Интересы"],
"Culture & history":["文化与历史","Культура и история"],
"Food":["美食","Еда"],
"Nature & parks":["自然与公园","Природа и парки"],
"Museums":["博物馆","Музеи"],
"Shopping":["购物","Шопинг"],
"Family activities":["亲子活动","Семейные занятия"],
"Maximum walking per day":["每天最大步行距离","Максимум ходьбы в день"],
"Gentle pace — drag to adjust (maximum 3.5 km)":["轻松节奏——拖动调整（最多 3.5 公里）","Спокойный темп — потяните, чтобы изменить (максимум 3,5 км)"],
"Create my 3 route options":["生成我的 3 条路线","Создать мои 3 маршрута"],
"Free preview. No payment or account needed yet.":["免费预览，暂时无需付款或注册。","Бесплатный просмотр. Оплата и аккаунт пока не нужны."],
"Your comfort promise":["我们的舒适承诺","Наше обещание комфорта"],
"Every route ≤ 3.5 km walking per day":["每条路线每天步行 ≤ 3.5 公里","Каждый маршрут — не более 3,5 км пешком в день"],
"Rest stop at least every 45 minutes":["至少每 45 分钟休息一次","Остановка для отдыха как минимум каждые 45 минут"],
"Step-free entrances checked in advance":["提前核查无台阶入口","Входы без ступеней проверяются заранее"],
"Toilets and baby-changing marked":["标注卫生间和婴儿护理台","Туалеты и пеленальные комнаты отмечены"],
"Prices shown before you book":["预订前明示价格","Цены видны до бронирования"],
"We saw the Forbidden City without rushing my mother.":["我们逛了故宫，一点没催我妈妈。","Мы посмотрели Запретный город, ни разу не поторопив маму."],
"The rest stops made all the difference.":["休息点安排得太贴心了。","Остановки для отдыха всё решили."],
"Family story, Stockholm":["家庭故事，斯德哥尔摩","Семейная история, Стокгольм"],
"Languages: English, Svenska, 中文 and 9 more.":["语言：English、中文、Русский 等 12 种。","Языки: English, 中文, Русский и ещё 9."],
"Talk to a human planner":["和真人规划师聊聊","Поговорить с планировщиком"],
"Choose the pace that fits":["选择适合您的节奏","Выберите подходящий темп"],
"Only three options, so the choice stays easy.":["只有三个选项，选择更轻松。","Всего три варианта — выбрать легко."],
"Gentle pace":["轻松节奏","Спокойный темп"],
"Comfort Route":["舒适路线","Комфортный маршрут"],
"Slowest pace, most rests":["最慢节奏，休息最多","Самый медленный темп, больше всего отдыха"],
"Every 30 min":["每 30 分钟","Каждые 30 минут"],
"Most comfortable":["最舒适","Самый комфортный"],
"Forbidden City step-free route":["故宫无台阶路线","Запретный город без ступеней"],
"Temple of Heaven morning visit":["天坛晨间游览","Утренний визит в Храм Неба"],
"Private car between sights":["景点间专车接送","Личный автомобиль между достопримечательностями"],
"Balanced Culture Route":["文化均衡路线","Сбалансированный культурный маршрут"],
"Culture with gentle pacing":["文化之旅，节奏舒缓","Культура в спокойном темпе"],
"Every 45 min":["每 45 分钟","Каждые 45 минут"],
"Recommended for your family":["为您的家庭推荐","Рекомендуется вашей семье"],
"Forbidden City + hutong walk":["故宫 + 胡同漫步","Запретный город + прогулка по хутунам"],
"National Museum highlights":["国家博物馆精华","Главное в Национальном музее"],
"Bilingual family guide":["双语家庭导游","Двуязычный семейный гид"],
"Budget-Smart Route":["省钱路线","Экономный маршрут"],
"Best value, still step-free":["最划算，依然无台阶","Лучшая цена, по-прежнему без ступеней"],
"Best value":["最划算","Лучшая цена"],
"Metro with lift stations":["有电梯的地铁站","Метро со станциями с лифтами"],
"Free museum entries":["博物馆免费入场","Бесплатный вход в музеи"],
"Group guide, small group":["小团导游","Групповой гид, маленькая группа"],
"Walking":["步行","Ходьба"],
"Rest stops":["休息点","Остановки для отдыха"],
"Step-free rating":["无台阶评分","Оценка доступности без ступеней"],
"Highlights":["亮点","Главное"],
"Estimated total":["预估总价","Примерная сумма"],
"View this itinerary":["查看这条行程","Посмотреть этот маршрут"],
"Comfort guarantee: if a step-free entrance is closed on the day,":["舒适保障：如果当天无台阶入口关闭，","Гарантия комфорта: если вход без ступеней в этот день закрыт,"],
"your guide reroutes you and the escrow payment stays protected.":["导游会为您改道，托管款项依然受保护。","гид изменит маршрут, а деньги в эскроу останутся защищены."],
"Adjust my needs":["调整我的需求","Изменить мои потребности"],
"Day 1 — Forbidden City, gently":["第 1 天——故宫，慢慢逛","День 1 — Запретный город, не спеша"],
"Step-free entrance, Meridian Gate":["午门无台阶入口","Вход без ступеней, ворота Умэнь"],
"Rest & toilets, Hall of Supreme Harmony":["太和殿休息与卫生间","Отдых и туалеты, Зал высшей гармонии"],
"Lunch nearby, quiet family restaurant":["附近午餐，安静的家庭餐厅","Обед рядом, тихий семейный ресторан"],
"Return to hotel, free afternoon":["返回酒店，下午自由活动","Возвращение в отель, свободный день"],
"Day 2 — Temple of Heaven & hutongs":["第 2 天——天坛与胡同","День 2 — Храм Неба и хутуны"],
"Morning tai chi with local seniors":["与本地长者一起晨练太极","Утреннее тайцзи с местными пожилыми людьми"],
"Shaded rest, Echo Wall garden":["回音壁花园林荫休息","Отдых в тени, сад Стены эха"],
"Hutong rickshaw, no walking needed":["胡同人力车，无需步行","Рикша по хутунам, ходить не нужно"],
"Tea house, early finish":["茶馆，早点结束","Чайный дом, раннее завершение"],
"Day 3 — Museum morning":["第 3 天——博物馆之晨","День 3 — Утро в музее"],
"National Museum, lift entrance":["国家博物馆，电梯入口","Национальный музей, вход с лифтом"],
"Children’s discovery corner":["儿童探索角","Детский уголок открытий"],
"Farewell lunch, guide handover":["告别午餐，导游交接","Прощальный обед, передача дел гиду"],
"Itinerary detail":["行程详情","Детали маршрута"],
"A quiet old Beijing hutong lane with bicycles and local residents":["安静的老北京胡同，自行车与居民","Тихий старый пекинский хутун с велосипедами и местными жителями"],
"Old Beijing hutong lanes near your route":["您路线附近的老北京胡同","Старые пекинские хутуны рядом с вашим маршрутом"],
"Good to know":["小贴士","Полезно знать"],
"Rest points and toilets marked":["休息点和卫生间已标注","Места отдыха и туалеты отмечены"],
"Baby-changing at every main stop":["每个主要站点都有婴儿护理台","Пеленальные комнаты на каждой главной остановке"],
"Weather: 18°C, light jacket advised":["天气：18°C，建议带薄外套","Погода: 18°C, советуем лёгкую куртку"],
"Guide meets you at the hotel lobby":["导游在酒店大堂与您会合","Гид встретит вас в холле отеля"],
"Route total":["路线总价","Итого по маршруту"],
"Book tickets &amp; guide":["预订门票与导游","Забронировать билеты и гида"],
"Booking summary":["预订摘要","Сводка бронирования"],
"Attraction tickets":["景点门票","Билеты в достопримечательности"],
"Guide Chen Wei (2 days)":["导游 Chen Wei（2 天）","Гид Чэнь Вэй (2 дня)"],
"Family lunch reservation":["家庭午餐预订","Бронирование семейного обеда"],
"Private car between sights":["景点间专车","Личный автомобиль между достопримечательностями"],
"Service fee":["服务费","Сервисный сбор"],
"Step-free transfers":["无台阶接送","Трансферы без ступеней"],
"Group guide (small group)":["小团导游","Групповой гид (маленькая группа)"],
"Metro with lift stations":["有电梯的地铁","Метро со станциями с лифтами"],
"Emergency travel insurance":["紧急旅行保险","Экстренная туристическая страховка"],
">Total<":[">总计<",">Итого<"],
"You pay into secure escrow, not directly to providers.":["您付款到安全托管账户，而不是直接给服务商。","Вы платите на безопасный эскроу-счёт, а не напрямую поставщикам."],
">Booking<":[">预订<",">Бронирование<"],
"Tickets & local services":["门票与本地服务","Билеты и местные услуги"],
"Everything is reserved in one place. Check each provider before you pay.":["所有项目一处预订。付款前请核查每个服务商。","Всё бронируется в одном месте. Проверьте каждого поставщика перед оплатой."],
"Forbidden City tickets":["故宫门票","Билеты в Запретный город"],
"15 Oct • 09:00 • step-free entrance":["10月15日 • 09:00 • 无台阶入口","15 октября • 09:00 • вход без ступеней"],
"Official scenic-area partner":["景区官方合作伙伴","Официальный партнёр достопримечательности"],
"Chen Wei — bilingual guide":["Chen Wei——双语导游","Чэнь Вэй — двуязычный гид"],
"English / Svenska basics • family specialist":["英语 / 中文 / 俄语基础 • 家庭专长","Английский / китайский / основы русского • специалист по семьям"],
"Licensed guide • ★ 4.9 (312 reviews)":["持证导游 • ★ 4.9（312 条评价）","Лицензированный гид • ★ 4,9 (312 отзывов)"],
"Family lunch reservation":["家庭午餐预订","Бронирование семейного обеда"],
"Quiet table, high chair, near exit":["安静桌位、儿童椅、靠近出口","Тихий столик, детский стульчик, рядом с выходом"],
"Verified restaurant • ★ 4.8":["认证餐厅 • ★ 4.8","Проверенный ресторан • ★ 4,8"],
"Check provider credentials":["查看服务商资质","Проверить документы поставщика"],
"Back to itinerary":["返回行程","Назад к маршруту"],
"Continue to secure payment":["继续安全付款","Перейти к безопасной оплате"],
"Provider verification":["服务商核查","Проверка поставщика"],
"Close verification dialog":["关闭核查窗口","Закрыть окно проверки"],
"Bilingual family guide • English / Svenska basics":["双语家庭导游 • 英语 / 中文 / 俄语基础","Двуязычный семейный гид • английский / китайский / основы русского"],
"★ 4.9 from 312 family reviews":["★ 4.9，来自 312 条家庭评价","★ 4,9 по 312 семейным отзывам"],
"✓ Licence verified":["✓ 执照已核查","✓ Лицензия проверена"],
"✓ Identity checked":["✓ 身份已核查","✓ Личность проверена"],
"Beijing tour-guide licence checked against the official register":["北京导游执照已与官方名录核对","Лицензия пекинского гида сверена с официальным реестром"],
"Identity and photo verified in person":["身份与照片已当面核实","Личность и фото проверены лично"],
"Step-free route training completed":["已完成无台阶路线培训","Пройдено обучение маршрутам без ступеней"],
"Free cancellation until 24 hours before the tour":["行程前 24 小时可免费取消","Бесплатная отмена за 24 часа до экскурсии"],
"Chen Wei knew every lift, ramp and quiet toilet. My mother never felt rushed.":["Chen Wei 熟悉每部电梯、每条坡道和安静的卫生间。我妈妈全程没有被催促的感觉。","Чэнь Вэй знал каждый лифт, пандус и тихий туалет. Маму ни разу не торопили."],
"Recent family review":["近期家庭评价","Недавний семейный отзыв"],
"Back to booking":["返回预订","Назад к бронированию"],
"Wallet, escrow & insurance":["钱包、托管与保险","Кошелёк, эскроу и страховка"],
"Pay safely, release later":["安全付款，之后放款","Платите безопасно, перевод позже"],
"Your money is held safely and released to providers only after your tour is completed.":["您的款项被安全托管，行程完成后才支付给服务商。","Ваши деньги надёжно хранятся и переводятся поставщикам только после завершения экскурсии."],
"How escrow protects you":["托管如何保护您","Как эскроу вас защищает"],
"You confirm":["您确认","Вы подтверждаете"],
"Funds are held in escrow — providers cannot take them yet.":["款项托管中——服务商还不能取走。","Средства в эскроу — поставщики пока не могут их получить."],
"You travel":["您出行","Вы путешествуете"],
"Guide, tickets and lunch happen as planned.":["导游、门票和午餐按计划进行。","Гид, билеты и обед — всё по плану."],
"You approve":["您确认完成","Вы одобряете"],
"After completion, funds are released. Disputes freeze payment.":["完成后放款；有争议则冻结付款。","После завершения средства переводятся. Спор замораживает платёж."],
"Medical help, trip interruption and lost documents —":["医疗援助、行程中断和证件丢失——","Медицинская помощь, прерывание поездки и потеря документов —"],
"decision on claims within 48 hours.":["理赔 48 小时内决定。","решение по заявлениям в течение 48 часов."],
"Insurance is on — included in the total.":["保险已开启——已包含在总价中。","Страховка включена — она уже в итоговой сумме."],
"Insurance is off — you can add it before the tour.":["保险已关闭——行程前仍可添加。","Страховка выключена — её можно добавить до экскурсии."],
"No hidden fees. The total you see is the total held in escrow:":["无隐藏费用。您看到的总价就是托管金额：","Без скрытых комиссий. Сумма, которую вы видите, — это сумма в эскроу:"],
"This is a course prototype — no real payment is taken.":["这是课程原型——不会收取真实付款。","Это учебный прототип — реальная оплата не взимается."],
"Confirm and hold funds safely":["确认并安全托管款项","Подтвердить и безопасно заморозить средства"],
"Order confirmation":["订单确认","Подтверждение заказа"],
"You&rsquo;re booked, Maria":["预订成功，Maria","Вы забронировали, Мария"],
"held safely in escrow":["已安全托管","надёжно заморожено в эскроу"],
"insurance included":["含保险","страховка включена"],
"Booking code":["预订代码","Код бронирования"],
"QR code placeholder for booking":["预订二维码占位","Заглушка QR-кода бронирования"],
"QR placeholder":["二维码占位","Заглушка QR"],
"Meeting point":["集合地点","Место встречи"],
"Hotel lobby, 08:40 on Day 1":["酒店大堂，第 1 天 08:40","Холл отеля, 08:40 в первый день"],
"Your guide":["您的导游","Ваш гид"],
"Chen Wei — messages in English":["Chen Wei——可用中文/俄文沟通","Чэнь Вэй — сообщения на вашем языке"],
"First entry":["首个入场","Первый вход"],
"Forbidden City, step-free entrance 09:00":["故宫无台阶入口 09:00","Запретный город, вход без ступеней в 09:00"],
"Add to My Trips":["加入我的行程","Добавить в мои поездки"],
"Download itinerary":["下载行程单","Скачать маршрут"],
"Get support":["获取支持","Получить поддержку"],
"Beijing with mother & daughter":["与妈妈和女儿的北京之旅","Пекин с мамой и дочерью"],
"Today — Day 1":["今天——第 1 天","Сегодня — день 1"],
"2.1 km total":["共 2.1 公里","всего 2,1 км"],
"Meet Chen Wei in the hotel lobby":["在酒店大堂与 Chen Wei 会合","Встреча с Чэнь Вэем в холле отеля"],
"Forbidden City, step-free entrance":["故宫无台阶入口","Запретный город, вход без ступеней"],
"Rest & toilets — Hall of Supreme Harmony":["休息与卫生间——太和殿","Отдых и туалеты — Зал высшей гармонии"],
"Family lunch, quiet table reserved":["家庭午餐，已订安静桌位","Семейный обед, тихий столик забронирован"],
"Back to hotel, free afternoon":["返回酒店，下午自由活动","Обратно в отель, свободный день"],
"Confirm day completed":["确认今日完成","Подтвердить завершение дня"],
"Change or cancel":["更改或取消","Изменить или отменить"],
"AR navigation":["AR 导航","AR-навигация"],
"Step-free directions with rest stops, in your language.":["无台阶路线指引，含休息点，用您的语言。","Указания без ступеней с местами отдыха на вашем языке."],
"Next rest stop: 180 m ahead":["下一个休息点：前方 180 米","Следующее место отдыха: 180 м впереди"],
"Nearest accessible toilet: 240 m":["最近的无障碍卫生间：240 米","Ближайший доступный туалет: 240 м"],
"Guide is 5 minutes away":["导游 5 分钟后到达","Гид будет через 5 минут"],
"Start AR navigation":["开始 AR 导航","Запустить AR-навигацию"],
"Live help in English":["中文/俄文在线帮助","Живая помощь на вашем языке"],
"A human planner answers within minutes, 07:00–22:00.":["真人规划师几分钟内回复，07:00–22:00。","Планировщик отвечает в течение нескольких минут, 07:00–22:00."],
"Message live help":["联系在线帮助","Написать в живую помощь"],
"Trip complete":["行程完成","Поездка завершена"],
"Thank you, Maria":["谢谢您，Maria","Спасибо, Мария"],
"Confirm completion to release the escrow payment to your providers.":["确认完成，即可将托管款支付给服务商。","Подтвердите завершение, чтобы перевести деньги из эскроу поставщикам."],
"Escrow settlement record":["托管结算记录","Запись расчёта эскроу"],
"Released ✓":["已放款 ✓","Переведено ✓"],
">Held<":[">托管中<",">Заморожено<"],
"Total settled":["结算总计","Итого рассчитано"],
"✓ Completion confirmed — escrow released to your providers.":["✓ 已确认完成——托管款已支付给服务商。","✓ Завершение подтверждено — деньги из эскроу переведены поставщикам."],
"Confirm completion &amp; release payment":["确认完成并放款","Подтвердить завершение и перевести оплату"],
"How was your trip?":["这次旅行怎么样？","Как прошла поездка?"],
"Star rating":["星级评分","Оценка в звёздах"],
"Gentle pace, wonderful guide. My mother felt safe every day.":["节奏舒缓，导游很棒。妈妈每天都觉得很安心。","Спокойный темп, замечательный гид. Мама каждый день чувствовала себя в безопасности."],
"Your review":["您的评价","Ваш отзыв"],
"Review submitted ✓":["评价已提交 ✓","Отзыв отправлен ✓"],
"Submit review":["提交评价","Отправить отзыв"],
"Plan another trip":["再规划一次旅行","Спланировать ещё поездку"],
"Travel poster: Beijing at our family's pace, October 2026":["旅行海报：北京，按我们家的节奏，2026 年 10 月","Туристический плакат: Пекин в ритме нашей семьи, октябрь 2026"],
"Travel poster":["旅行海报","Туристический плакат"],
"at our family&rsquo;s pace":["按我们家的节奏","в ритме нашей семьи"],
"Maria • Mother • Daughter":["Maria • 妈妈 • 女儿","Мария • Мама • Дочь"],
"October 2026":["2026 年 10 月","Октябрь 2026"],
"Share your travel poster":["分享您的旅行海报","Поделиться плакатом"],
"Poster link ready to share (prototype — nothing was posted).":["海报链接已备好可分享（原型——未实际发布）。","Ссылка на плакат готова (прототип — ничего не опубликовано)."],
"AR preview: next rest stop 180 m ahead, step-free path highlighted.":["AR 预览：下一个休息点在前方 180 米，无台阶路径已高亮。","Предпросмотр AR: следующее место отдыха в 180 м, путь без ступеней подсвечен."],
"We are here, in your language":["我们在这里，用您的语言服务","Мы здесь, на вашем языке"],
"Cancel, dispute, refund or report — with clear timelines, no phone queues.":["取消、争议、退款或举报——时限清晰，无需电话排队。","Отмена, спор, возврат или жалоба — с чёткими сроками, без телефонных очередей."],
"Cancel booking":["取消预订","Отменить бронирование"],
"Free until 24 hours before the tour":["行程前 24 小时免费取消","Бесплатно за 24 часа до экскурсии"],
"Start cancellation":["开始取消","Начать отмену"],
"Open a dispute":["发起争议","Открыть спор"],
"Escrow stays frozen while we review":["审核期间托管款保持冻结","Деньги в эскроу заморожены на время проверки"],
"Insurance claim":["保险理赔","Страховое заявление"],
"Decision within 48 hours":["48 小时内决定","Решение в течение 48 часов"],
"File a claim":["提交理赔","Подать заявление"],
"Report a problem":["报告问题","Сообщить о проблеме"],
"Safety reports reviewed within 4 hours":["安全报告 4 小时内审核","Сообщения о безопасности рассматриваются в течение 4 часов"],
"Report now":["立即报告","Сообщить сейчас"],
"Your refund status —":["您的退款状态——","Статус вашего возврата —"],
"Request received":["已收到申请","Запрос получен"],
"15 Oct, 16:20":["10月15日 16:20","15 октября, 16:20"],
"Provider response":["服务商回复","Ответ поставщика"],
"Within 24 hours":["24 小时内","В течение 24 часов"],
">Decision<":[">决定<",">Решение<"],
"Refund to your card":["退款到您的卡","Возврат на вашу карту"],
"3–5 working days":["3–5 个工作日","3–5 рабочих дней"],
"Escrow stays frozen until the decision, so your money cannot disappear":["决定作出前托管款保持冻结，您的钱不会消失","Деньги в эскроу заморожены до решения, поэтому они не могут пропасть"],
"while a dispute is open.":["只要争议未解决。","пока спор открыт."],
"About & accessibility":["关于与无障碍","О нас и доступность"],
"Checked, not just claimed":["实地核查，而非空谈","Проверено, а не просто заявлено"],
"Accessibility information is verified before it reaches your itinerary — entrances, lifts, toilets and rest points included.":["无障碍信息在进入您的行程前都会核实——包括入口、电梯、卫生间和休息点。","Информация о доступности проверяется до попадания в ваш маршрут — включая входы, лифты, туалеты и места отдыха."],
"The Great Wall winding over green mountains near Beijing":["长城蜿蜒于北京近郊的青山之间","Великая Китайская стена, извивающаяся по зелёным горам под Пекином"],
"Great Wall — cable car up, gentle section chosen for your family":["长城——缆车上山，为家人选的平缓路段","Великая Китайская стена — подъём на канатной дороге, лёгкий участок для вашей семьи"],
"How we verify":["我们如何核查","Как мы проверяем"],
"Guides confirm step-free entrances in advance; closures trigger a reroute and escrow stays protected.":["导游提前确认无台阶入口；如关闭则改道，托管款依然受保护。","Гиды заранее подтверждают входы без ступеней; при закрытии маршрут меняется, а деньги в эскроу защищены."],
">Languages<":[">语言<",">Языки<"],
"English, Svenska, 中文 and 9 more — planner, guide messages and live help included.":["English、中文、Русский 等 12 种——规划、导游消息和在线帮助全覆盖。","English, 中文, Русский и ещё 9 — планировщик, сообщения гида и живая помощь."],
"Family first":["家庭优先","Семья прежде всего"],
"Routes are built for three generations travelling together: seniors, parents and children.":["路线为三代同行设计：长辈、父母和孩子。","Маршруты созданы для трёх поколений вместе: пожилых, родителей и детей."],
"Our accessibility principles":["我们的无障碍原则","Наши принципы доступности"],
"Maximum 3.5 km walking per day, shown before you book":["每天步行最多 3.5 公里，预订前明示","Максимум 3,5 км пешком в день, видно до бронирования"],
"Rest stop at least every 45 minutes":["至少每 45 分钟休息一次","Остановка для отдыха как минимум каждые 45 минут"],
"Toilets and baby-changing marked on every route":["每条路线都标注卫生间和婴儿护理台","Туалеты и пеленальные комнаты отмечены на каждом маршруте"],
"Large, readable type and high contrast everywhere":["大字号易读字体，全站高对比度","Крупный читаемый шрифт и высокий контраст везде"],
"Never more than three route choices":["永远不超过三个路线选项","Никогда не больше трёх вариантов маршрута"],
"Talk to a human planner":["和真人规划师聊聊","Поговорить с планировщиком"],
"Questions about wheelchairs, medication timing or a quieter route?":["关于轮椅、用药时间或更安静路线的问题？","Вопросы о колясках, времени приёма лекарств или более тихом маршруте?"],
"A planner replies in your language.":["规划师会用您的语言回复。","Планировщик ответит на вашем языке."],
"Contact support":["联系支持","Связаться с поддержкой"],
"Beijing Smart Tour is a Product Design Course":["Beijing Smart Tour 是产品设计课程","Beijing Smart Tour — учебный прототип курса Product Design"],
"prototype by li jiahao (Web design + AI agent design). No real bookings or payments are processed.":["原型，作者 li jiahao（网页设计 + AI 智能体设计）。不处理真实预订或付款。","автор li jiahao (веб-дизайн + дизайн ИИ-агента). Реальные бронирования и платежи не обрабатываются."],
"Maria (38), mother (68), daughter (6)":["Maria（38），妈妈（68），女儿（6）","Мария (38), мама (68), дочь (6)"],
"Booking":["预订","Бронирование"],
"Guide Chen Wei":["导游 Chen Wei","Гид Чэнь Вэй"],
"started for booking":["已为预订启动","начато для бронирования"],
"we will reply in English within the timeline shown below.":["我们会在下方时限内用您的语言回复。","мы ответим на вашем языке в сроки, указанные ниже."],
"Home":["首页","Главная"],
"AI Planner":["AI 规划","ИИ-планировщик"],
"My Trips":["我的行程","Мои поездки"],
"Support":["支持","Поддержка"],
"Culture &amp; history":["文化与历史","Культура и история"],
"Nature &amp; parks":["自然与公园","Природа и парки"],
"Within 48 hours":["48 小时内","В течение 48 часов"],
"— Held":["——托管中","— заморожено"],
"Rest &amp; toilets":["休息与卫生间","Отдых и туалеты"]
};
const I18N_PATTERNS = [
 [/Covers all (\d+) travellers for/g, ["覆盖全部 $1 位出行人，仅需","Покрывает всех путешественников ($1) за"]],
 [/For (\d+) travellers,/g, ["共 $1 位出行人，","Для путешественников ($1),"]],
 [/(\d+) travellers/g, ["$1 位出行人","Путешественников: $1"]],
 [/maximum ([\d.]+) km walking per day/g, ["每天步行最多 $1 公里","максимум $1 км пешком в день"]],
 [/([\d.]+) km \/ day/g, ["$1 公里/天","$1 км/день"]],
 [/(\d+) days/g, ["$1 天","Дней: $1"]],
 [/Your rating: (\d) of 5/g, ["您的评分：$1 / 5","Ваша оценка: $1 из 5"]],
 [/aria-label="(\d) stars?"/g, ['aria-label="$1 星"','aria-label="Оценка: $1"']],
 [/Walking distance ([\d.]+ km)/g, ["步行距离 $1","Дистанция ходьбы $1"]],
 [/Remove one (\w+)/g, ["减少一位 $1","Убрать одного: $1"]],
 [/Add one (\w+)/g, ["增加一位 $1","Добавить одного: $1"]],
];
function tPhrase(s){
  if (LANG === "en" || s == null) return s;
  let out = String(s);
  const keys = Object.keys(I18N).sort((a,b) => b.length - a.length);
  for (const k of keys) if (out.includes(k)) out = out.split(k).join(I18N[k][LANG === "zh" ? 0 : 1]);
  for (const [re, reps] of I18N_PATTERNS) out = out.replace(re, reps[LANG === "zh" ? 0 : 1]);
  return out;
}
function translateHTML(html){
  if (LANG === "en") return html;
  const keep = [];
  let out = html.replace(/data-(value|support)="[^"]*"|src="data:[^"]*"/g, m => { keep.push(m); return "\u0001" + (keep.length - 1) + "\u0002"; });
  out = tPhrase(out.replace(/\s+/g, " "));
  return out.replace(/\u0001(\d+)\u0002/g, (m,i) => keep[Number(i)]);
}
let chromeOriginal = null;
function applyChrome(){
  const header = document.querySelector(".site-header");
  const footer = document.querySelector(".site-footer");
  if (!chromeOriginal) chromeOriginal = { h: header.innerHTML, f: footer.innerHTML };
  header.innerHTML = translateHTML(chromeOriginal.h);
  footer.innerHTML = translateHTML(chromeOriginal.f);
  const sel = document.getElementById("lang");
  if (sel) sel.value = LANG;
  document.documentElement.lang = LANG === "zh" ? "zh-CN" : LANG;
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
  document.getElementById("app").innerHTML = translateHTML(VIEWS[viewName]());
  document.title = tPhrase(TITLES[name]) + " — Beijing Smart Tour";
  applyChrome();
  document.querySelectorAll("[data-nav]").forEach(a =>
    a.toggleAttribute("aria-current", false) ||
    (a.dataset.nav === viewName ? a.setAttribute("aria-current","page") : a.removeAttribute("aria-current")));
  document.getElementById("modal-root").innerHTML = name === "verify" ? translateHTML(verifyModal()) : "";
  if (name === "verify"){
    const close = document.querySelector(".modal-close");
    if (close) close.focus();
  }
  window.scrollTo(0, 0);
}
function rerenderKeepScroll(){
  const y = window.scrollY;
  const name = currentRoute();
  document.getElementById("app").innerHTML = translateHTML(VIEWS[name === "verify" ? "booking" : name]());
  if (name === "verify") document.getElementById("modal-root").innerHTML = translateHTML(verifyModal());
  window.scrollTo(0, y);
}

/* ---------- Interactions ---------- */
document.addEventListener("click", e => {
  const chip = e.target.closest("[data-chip]");
  if (chip){
    const set = state[chip.dataset.chip], value = chip.dataset.value;
    set.has(value) ? set.delete(value) : set.add(value);
    chip.setAttribute("aria-pressed", set.has(value));
    chip.textContent = (set.has(value) ? "✓ " : "") + tPhrase(value);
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
    document.getElementById("rating-note").textContent = tPhrase("Your rating: " + state.rating + " of 5");
    return;
  }
  if (e.target.id === "confirm-complete"){ state.completed = true; rerenderKeepScroll(); return; }
  if (e.target.id === "submit-review"){ state.reviewSubmitted = true; rerenderKeepScroll(); return; }
  if (e.target.id === "share-poster"){
    document.getElementById("share-note").textContent =
      tPhrase("Poster link ready to share (prototype — nothing was posted)."); return;
  }
  if (e.target.id === "ar-start"){
    document.getElementById("ar-note").textContent =
      tPhrase("AR preview: next rest stop 180 m ahead, step-free path highlighted."); return;
  }
  const support = e.target.closest("[data-support]");
  if (support){
    const note = document.getElementById("support-note");
    note.hidden = false;
    note.textContent = tPhrase(support.dataset.support) + tPhrase(" started for booking ") + BOOKING_CODE +
      tPhrase(" — we will reply in English within the timeline shown below.");
    note.scrollIntoView({ behavior:"smooth", block:"center" });
    return;
  }
  if (e.target.id === "download-itinerary"){
    const text = ["Beijing Smart Tour — " + route().name,
      fmtDate(state.startDate) + " – " + fmtDate(state.endDate),
      "Booking " + BOOKING_CODE + " • Guide Chen Wei", "",
      ...DAYS.flatMap(d => [d[0] + " (" + d[1] + ")", ...d[2].map(t => "  " + t[0] + "  " + t[1]), ""])
    ].map(tPhrase).join("\n");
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
    LANG = e.target.value;
    try { localStorage.setItem("bst-lang", LANG); } catch (err) {}
    applyChrome();
    rerenderKeepScroll();
    document.title = tPhrase(TITLES[currentRoute()]) + " — Beijing Smart Tour";
  }
});
document.addEventListener("input", e => {
  if (e.target.id === "km"){
    state.maxKm = Number(e.target.value);
    document.getElementById("km-out").textContent = tPhrase(state.maxKm.toFixed(1) + " km / day");
  }
  if (e.target.id === "start" || e.target.id === "end"){
    state[e.target.id === "start" ? "startDate" : "endDate"] = e.target.value;
    const days = document.getElementById("days-readout");
    if (days) days.value = tPhrase(tripDays() + " days");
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
