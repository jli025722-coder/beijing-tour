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

    <section class="block" aria-labelledby="why-choices">
      <p class="eyebrow" style="margin-top:0">Smarter choices</p>
      <h2 id="why-choices">Why these choices, not just where to go</h2>
      <p class="lede">For Maria (38), her mother (68) and her daughter (6), every recommendation
        answers three questions: why this route, who it suits, and what you trade off.
        Walking stays under 3.5 km a day, with rests planned before sights are added.</p>
      <div class="grid grid-3">
        ${[["Comfort Route — ¥2,480","2.4 km / day • rests every 30 min",
             "Why choose it: the least walking and a private car between sights, so transfers never become the hardest part of the day.",
             "Trade-off: the highest price, and fewer sights so the pace can stay slow."],
           ["Balanced Culture Route — ¥1,960","3.2 km / day • rests every 45 min",
             "Why choose it: the Forbidden City, hutongs and a museum in three days, with a bilingual guide handling tickets and timing.",
             "Trade-off: close to the walking limit, so mornings start on time and afternoons stay free."],
           ["Budget-Smart Route — ¥1,380","3.5 km / day • rests every 45 min",
             "Why choose it: metro stations with lifts, free museum entries and a small-group guide keep the same sights for less.",
             "Trade-off: walking sits at the daily cap and the group sets the pace, not your family."]]
          .map(c => `<article class="card why-card"><h3>${c[0]}</h3>
            <p><span class="chip chip-static">${c[1]}</span></p>
            <p class="muted">${c[2]}</p><p class="muted">${c[3]}</p></article>`).join("")}
      </div>
      <div class="cta-row">
        <a class="btn btn-primary" href="#/choices">See why we chose these routes</a>
        <a class="btn btn-ghost" href="#/process">Design process</a>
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
    <section class="block panel-sand" aria-labelledby="about-process">
      <h2 id="about-process">Design process</h2>
      <p class="muted">This site was not generated in one step. It follows a traceable process:
        research, persona, information architecture, user flow, wireframes, visual design,
        components, prototype, then a testing plan and iteration.</p>
      <div class="cta-row" style="margin-bottom:0">
        <a class="btn btn-teal" href="#/process">See the design process</a>
        <a class="btn btn-ghost" href="https://www.figma.com/design/bqdnrbGC8iDtlegRsZ98No"
          target="_blank" rel="noopener noreferrer">Open the Figma file</a>
      </div>
    </section>
    <p class="small muted" style="margin-top:36px">Beijing Smart Tour is a Product Design Course
      prototype by li jiahao (Web design + AI agent design). No real bookings or payments are processed.</p>
  </div>`;
}


function viewChoices(){
  const routeCards = [
    ["Comfort Route — ¥2,480","2.4 km / day","Rests every 30 min",
     "The least walking of the three routes, a private car between sights, and the most rest stops. Transfers and queues are where a 68-year-old and a 6-year-old tire first, so this route spends money there instead of on more sights.",
     "A family whose first priority is energy: a tired arrival day, a mother who needs frequent sits, or anyone who would rather see fewer places well.",
     "The highest price, and deliberately fewer sights. You give up wandering time in the hutongs to protect the pace."],
    ["Balanced Culture Route — ¥1,960","3.2 km / day","Rests every 45 min",
     "The cultural core in three days — Forbidden City, Temple of Heaven with hutongs, and a museum morning — with a bilingual family guide who handles timed tickets, entrances and pacing so Maria does not have to.",
     "This family on 15–17 October: it is the default recommendation because it fits the 3.5 km cap with room to spare and still feels like a real Beijing trip.",
     "Walking is close to the limit, so the plan depends on starting the main sight in the morning and keeping afternoons free."],
    ["Budget-Smart Route — ¥1,380","3.5 km / day","Rests every 45 min",
     "The same headline sights for ¥580 less than Balanced: metro stations chosen for lifts, free museum entries, and a small-group guide instead of a private one. Step-free routing is kept, comfort extras are not.",
     "A family watching the budget whose mother is comfortable on the metro and whose daughter can manage a group pace.",
     "Walking sits exactly at the 3.5 km cap and the group, not your family, sets the timing. There is the least slack if someone is tired."],
  ];
  const sights = [
    ["Forbidden City","Chosen first",
     "The one sight a first-time family should not miss, and it is central, so transfers stay short. Our Day 1 plan uses a step-free entrance and a 2.1 km route with a rest and toilets halfway.",
     "It is large and ticketed by time slot, with security queues. Book through official channels as early as they allow, carry the ID used for booking, and never pair it with a second big sight the same day."],
    ["Temple of Heaven","Chosen for the morning",
     "A park first and a monument second: flatter paths, shade, benches, and local seniors doing morning tai chi. For a 68-year-old it is the gentlest headline sight; for a 6-year-old there is space to move.",
     "Its value is in the morning atmosphere, so it earns an early start on Day 2 rather than an afternoon slot."],
    ["Summer Palace","Chosen, but as a choice",
     "Lakeside scenery with a low-effort loop: you can enjoy Kunming Lake without climbing to every hall. It is the best nature option that still works at a gentle pace.",
     "It sits away from the centre, so it costs half a day in travel. In a three-day trip it competes with the museum morning — we recommend picking one, not squeezing both."],
    ["Great Wall","Deliberately not in the 3-day core",
     "Iconic, but far from the centre, with slopes and steps even where a cable car helps. For three days, a 3.5 km walking cap, a 68-year-old and a 6-year-old, it would consume the energy budget of the whole trip.",
     "Add it only with a fourth day or on the Comfort Route with a private car, choose a gentler section, and check cable-car operation and weather on official channels before you go."],
    ["Hutongs","Chosen for everyday Beijing",
     "Old lanes show how Beijing lives, not only how it ruled: breakfast stalls, courtyards, neighbours. A rickshaw option means the experience does not have to cost walking distance.",
     "Some lanes are uneven, so we stay on main lanes, keep the walk short, and agree any rickshaw price before setting off."],
  ];
  const durations = [
    ["Half a day","One anchor sight, done gently",
     "Temple of Heaven in the morning, or a hutong walk with lunch. One sight plus a proper rest beats two sights rushed."],
    ["One day","The Forbidden City, with an early finish",
     "Morning entry, lunch nearby, free afternoon. A single full day should still end before everyone is exhausted."],
    ["Two to three days","This trip: 15–17 October",
     "Forbidden City, then Temple of Heaven with hutongs, then a museum morning or the Summer Palace. Each day has one anchor and one lighter experience."],
    ["Four days","Add depth, not speed",
     "The fourth day is where the Great Wall or the Summer Palace fits without stealing rest from the other days. Extra time buys slack, not a longer checklist."],
  ];
  const practical = [
    ["How to get there",
     "Prefer metro stations with lifts, or a taxi or private car door to door when energy matters more than price. Check lift status and step-free entrances before the day, not at the gate."],
    ["Tickets and booking",
     "Popular sights use timed, advance booking through official channels, and museums may need a reservation too. Book early, keep the booking ID with you, and treat any unofficial seller with caution."],
    ["Opening hours",
     "Hours vary by season and some sights close on certain days, so this page does not print exact times. Check the official site or app for your date before you plan the morning around it."],
  ];
  const stays = [
    ["Near the centre, Dongcheng side",
     "Shortest transfers to the Forbidden City and hutongs, which protects the walking budget. The trade-off is price: central family rooms cost more."],
    ["Near the Temple of Heaven",
     "Quieter streets and a park for gentle mornings, usually kinder on price. The trade-off is a longer ride to the Forbidden City on Day 1."],
    ["By a metro interchange with lifts",
     "The practical choice if the budget matters: one lift station near the hotel keeps every day step-free. Check the hotel itself for a step-free entrance, a lift, a family room and breakfast before booking."],
  ];
  const faqs = [
    ["Is the Great Wall worth it in only three days?",
     "For this family, usually not. It is a long transfer plus slopes, and it would use up the energy the other two days need. With a fourth day, or on the Comfort Route with a private car and a cable car, it becomes a good choice instead of a punishing one."],
    ["What if my mother is tired in the middle of the day?",
     "The plan already assumes it: rests every 30 to 45 minutes, one anchor sight per day, and free afternoons. Drop the lighter second experience first — the route is built so the day still works without it."],
    ["What if Forbidden City tickets sell out?",
     "Book through official channels as early as they allow. If your slot is gone, swap Day 1 and Day 2 rather than buying from an unofficial seller, and let the guide re-time the rest of the plan."],
    ["What happens on a rainy day?",
     "Swap the museum morning into the rainy slot and move the park or hutong time to a dry day. That is why the three days are ordered by flexibility, not only by fame."],
    ["How much walking is it, really?",
     "Every route stays at or under 3.5 km a day: Comfort 2.4 km, Balanced 3.2 km, Budget-Smart 3.5 km. The itinerary shows each day separately — 2.1 km, 2.8 km and 1.6 km — so you can judge the hardest day before booking."],
    ["Will a 6-year-old be bored?",
     "Each day mixes one famous sight with something active or tasty: tai chi in the park, a rickshaw ride, a children’s discovery corner, and lunch chosen for families. Shorter sights, more variety, earlier finishes."],
  ];
  return `<div class="wrap">
    ${head("Smarter choices","Why these choices, not just where to go",
      "Beijing has more sights than any family can see. The value here is the choosing: why these routes, who they suit, and what each one trades off — for Maria (38), her mother (68) and her daughter (6), 15–17 October 2026, walking at most 3.5 km a day.")}
    <section aria-labelledby="rules">
      <h2 id="rules">The rules behind every choice</h2>
      <div class="grid grid-2">
        ${[["Walking budget first","Sights are added only while the day stays under 3.5 km. Distance is a design limit, not an afterthought."],
           ["One anchor sight a day","Each day has one headline sight and one lighter experience, so a tired afternoon never breaks the plan."],
           ["Rests before distance","Rest stops, toilets and shade are placed first; the route is drawn between them."],
           ["Ticket difficulty counts","A sight that is hard to book or far away must earn its place against an easier sight nearby."]]
          .map(c => `<article class="card-flat why-card"><h3>${c[0]}</h3><p class="muted">${c[1]}</p></article>`).join("")}
      </div>
    </section>

    <section class="block" aria-labelledby="route-why">
      <h2 id="route-why">Three routes: why, who, and the trade-off</h2>
      <p class="lede">Only three options, because ten options would push the hard work back onto the family.</p>
      <div class="grid grid-3">
        ${routeCards.map(c => `<article class="card why-card"><h3>${c[0]}</h3>
          <div class="metric-row"><span class="chip chip-static">${c[1]}</span>
          <span class="chip chip-static">${c[2]}</span></div>
          <span class="choice-label">Why choose it</span><p class="muted">${c[3]}</p>
          <span class="choice-label">Best for</span><p class="muted">${c[4]}</p>
          <span class="choice-label">Trade-off</span><p class="muted">${c[5]}</p></article>`).join("")}
      </div>
      <div class="cta-row"><a class="btn btn-primary" href="#/routes">Compare the three routes</a>
      <a class="btn btn-ghost" href="#/planner">Change my needs first</a></div>
    </section>

    <section class="block" aria-labelledby="sight-why">
      <h2 id="sight-why">Why these sights — and why one is left out</h2>
      <div class="grid grid-2">
        ${sights.map(s => `<article class="card why-card">
          <span class="badge">${s[1]}</span><h3 style="margin-top:12px">${s[0]}</h3>
          <span class="choice-label">Why it is in</span><p class="muted">${s[2]}</p>
          <span class="choice-label">Watch out</span><p class="muted">${s[3]}</p></article>`).join("")}
      </div>
    </section>

    <section class="block" aria-labelledby="how-long">
      <h2 id="how-long">How long do you need?</h2>
      <div class="grid grid-2">
        ${durations.map(d => `<article class="card-flat why-card">
          <span class="badge">${d[0]}</span><h3 style="margin-top:12px">${d[1]}</h3>
          <p class="muted">${d[2]}</p></article>`).join("")}
      </div>
    </section>

    <section class="block" aria-labelledby="practical">
      <h2 id="practical">Practical information</h2>
      <div class="grid grid-3">
        ${practical.map(p => `<article class="card why-card"><h3>${p[0]}</h3>
          <p class="muted">${p[1]}</p></article>`).join("")}
      </div>
      <p class="notice">Opening hours, ticket rules and prices change. Always confirm on the
        official site or app for the sight before you travel.</p>
    </section>

    <section class="block" aria-labelledby="stay">
      <h2 id="stay">Where to stay, and why</h2>
      <div class="grid grid-3">
        ${stays.map(s => `<article class="card why-card"><h3>${s[0]}</h3>
          <p class="muted">${s[1]}</p></article>`).join("")}
      </div>
    </section>

    <section class="block" aria-labelledby="faq">
      <h2 id="faq">Questions families ask before choosing</h2>
      ${faqs.map(f => `<details class="faq"><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join("")}
      <div class="cta-row"><a class="btn btn-primary" href="#/planner">Plan my Beijing trip</a>
      <a class="btn btn-ghost" href="#/process">How this was designed</a></div>
    </section>
  </div>`;
}

function viewProcess(){
  const steps = [
    ["Research","Course brief, Beijing sights, and the constraints of travelling with a senior and a child: walking limits, rests, toilets, ticket difficulty. Visual references were collected on the course Pinterest board before any screen was drawn."],
    ["Persona","One concrete family anchors every decision: Maria Lindqvist, 38, from Stockholm, with her mother (68) and daughter (6), in Beijing on 15–17 October 2026, walking at most 3.5 km a day. If a screen does not help her choose, it does not belong."],
    ["Information architecture","Content is organised around choosing, not listing: needs first, then only three routes, then the itinerary, booking, payment protection, the trip itself, and support. Smarter choices explains the reasoning behind the routes."],
    ["User flow","Planner, route options, itinerary detail, tickets and guide, provider verification, escrow payment, confirmation, My Trips, completion and review, and support with a refund tracker. Every step answers the question the previous step raises."],
    ["Wireframes","The work is traceable in Figma step by step: User Journey and business process, then Page Flow with phase titles and call-to-action text only, then grey UX mock composition with no final text, then the final UI. Each screen can be followed back to the decision before it."],
    ["Visual design","The UI is built over the Ant Design design system, adapted with only a few colours — deep teal, warm sand and an orange call to action — plus large readable type and high contrast, because the audience includes a 68-year-old reading on a phone."],
    ["Components and specification","Buttons, chips, cards, steppers, route cards, timelines and the escrow tracker follow Ant Design component patterns as reusable components with defined states, documented with the design specification in Figma."],
    ["Prototype","The Figma prototype covers desktop and mobile. This website is the working version of the same flow, with hash routing so every view can be opened and shared directly."],
    ["Testing plan and iteration","Planned checks are task-based: can a first-time visitor explain why Balanced is recommended, find the walking distance for Day 2, and complete booking without help. Findings will be recorded as design changes, not invented results."],
  ];
  const iterations = [
    ["Real photos replaced placeholders","Sight cards and the hero now use real photographs of the Forbidden City, Temple of Heaven, Summer Palace, Great Wall and hutongs, so families can judge places visually."],
    ["Three languages made real","English, Chinese and Russian now translate every view, the navigation and the footer, and the choice is remembered between visits."],
    ["Mobile version added","The Figma file gained a matching mobile prototype, and this site collapses to one column with large tap targets on small screens."],
    ["Choice reasoning made visible","Teacher feedback asked why these routes, not only where to go. The Smarter choices page now states the why, the who and the trade-off for every route and sight."],
  ];
  return `<div class="wrap">
    ${head("Design process","How this prototype was made",
      "A traceable path from research to a working website, so the design decisions can be checked, not only the final screens admired.")}
    <div class="panel-teal" style="margin-bottom:28px">
      <h2>See the design file</h2>
      <p>Desktop and mobile prototype frames, the traceable chain from User Journey to Page Flow to grey UX mock to final UI, the design process and the components and specification live in the Figma file for this project.</p>
      <a class="btn btn-primary" href="https://www.figma.com/design/bqdnrbGC8iDtlegRsZ98No"
        target="_blank" rel="noopener noreferrer">Open the Figma file</a>
    </div>
    <section aria-labelledby="process-steps">
      <h2 id="process-steps">From research to prototype</h2>
      <ol class="process-steps">
        ${steps.map((s,i) => `<li><div class="step-num" aria-hidden="true">${i+1}</div>
          <div><h3>${s[0]}</h3><p>${s[1]}</p></div></li>`).join("")}
      </ol>
    </section>
    <section class="block" aria-labelledby="course-task">
      <h2 id="course-task">Aligned with the course task</h2>
      <div class="grid grid-3">
        ${[["Non-standard inspiration, adapted",
             "The course points to recent non-standard work — augmented reality, film-like interactive sites, and award galleries such as the Webby Awards. We borrow two ideas, each marked in Figma at the screen where it applies: AR step-free navigation with rest stops on the My Trips screen, and a cinematic travel-poster moment on the trip-complete screen. We differ where our users require it: no gesture-heavy spectacle or autoplay, because a 68-year-old and a 6-year-old need large type, calm pacing and never more than three choices."],
           ["Post-delivery testing and data (plan)",
             "Planned, not yet run, and annotated in Figma with arrows to the exact screen: A/B tests on route-card order and choice wording; product logs and web analytics to see where families leave the planner; a short survey after the trip; and benchmark usability tasks, such as explaining why Balanced is recommended. Results will be reported as measured, not assumed."],
           ["Users, business process, value",
             "Target users are three-generation international families. The business process runs planner, guide and tickets, escrow payment, trip, completion and review, inside a wider system of official ticket channels, metro lifts, maps and guide messaging. Value Canvas view: strengths are visible choice reasoning and a walking cap; improvements needed are real ticket availability, live lift status, and testing with real seniors."]]
          .map(c => `<article class="card why-card"><h3>${c[0]}</h3>
            <p class="muted">${c[1]}</p></article>`).join("")}
      </div>
    </section>
    <section class="block" aria-labelledby="iterations">
      <h2 id="iterations">What changed along the way</h2>
      <div class="grid grid-2">
        ${iterations.map(c => `<article class="card why-card"><h3>${c[0]}</h3>
          <p class="muted">${c[1]}</p></article>`).join("")}
      </div>
      <div class="cta-row"><a class="btn btn-primary" href="#/choices">Read the smarter choices</a>
      <a class="btn btn-ghost" href="#/about">About and accessibility</a></div>
    </section>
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
"Rest &amp; toilets":["休息与卫生间","Отдых и туалеты"],
"Smarter choices":["更明智的选择","Более разумный выбор"],
">Smarter choices<":[">更明智的选择<",">Более разумный выбор<"],
"Design process":["设计过程","Процесс проектирования"],
">Design process<":[">设计过程<",">Процесс проектирования<"],
"Why these choices, not just where to go":["为什么这样选，而不只是去哪里","Почему именно этот выбор, а не просто куда пойти"],
"For Maria (38), her mother (68) and her daughter (6), every recommendation answers three questions: why this route, who it suits, and what you trade off. Walking stays under 3.5 km a day, with rests planned before sights are added.":["为 Maria（38 岁）、她的母亲（68 岁）和女儿（6 岁），每条推荐都回答三个问题：为什么选这条路线、适合谁、要做何取舍。每天步行不超过 3.5 公里，休息点先于景点排入计划。","Для Марии (38), её мамы (68) и дочери (6) каждая рекомендация отвечает на три вопроса: почему этот маршрут, кому он подходит и чем приходится поступиться. Ходьба — не более 3,5 км в день, а отдых планируется раньше, чем добавляются достопримечательности."],
"Comfort Route — ¥2,480":["舒适路线——¥2,480","Комфортный маршрут — ¥2 480"],
"Balanced Culture Route — ¥1,960":["文化均衡路线——¥1,960","Сбалансированный культурный маршрут — ¥1 960"],
"Budget-Smart Route — ¥1,380":["省钱路线——¥1,380","Экономный маршрут — ¥1 380"],
"2.4 km / day • rests every 30 min":["2.4 公里/天 • 每 30 分钟休息","2,4 км/день • отдых каждые 30 минут"],
"3.2 km / day • rests every 45 min":["3.2 公里/天 • 每 45 分钟休息","3,2 км/день • отдых каждые 45 минут"],
"3.5 km / day • rests every 45 min":["3.5 公里/天 • 每 45 分钟休息","3,5 км/день • отдых каждые 45 минут"],
"Why choose it: the least walking and a private car between sights, so transfers never become the hardest part of the day.":["为什么选它：步行最少，景点间专车接送，换乘永远不会成为一天中最累的部分。","Почему выбрать: меньше всего ходьбы и личный автомобиль между достопримечательностями, поэтому переезды никогда не станут самой тяжёлой частью дня."],
"Trade-off: the highest price, and fewer sights so the pace can stay slow.":["取舍：价格最高，景点更少，以换取缓慢的节奏。","Компромисс: самая высокая цена и меньше достопримечательностей, чтобы темп оставался медленным."],
"Why choose it: the Forbidden City, hutongs and a museum in three days, with a bilingual guide handling tickets and timing.":["为什么选它：三天看故宫、胡同和博物馆，双语导游负责门票与时间安排。","Почему выбрать: Запретный город, хутуны и музей за три дня, а двуязычный гид берёт на себя билеты и расписание."],
"Trade-off: close to the walking limit, so mornings start on time and afternoons stay free.":["取舍：接近步行上限，因此上午准时出发，下午保持自由。","Компромисс: близко к пределу ходьбы, поэтому утро начинается вовремя, а день остаётся свободным."],
"Why choose it: metro stations with lifts, free museum entries and a small-group guide keep the same sights for less.":["为什么选它：有电梯的地铁站、博物馆免费入场和小团导游，同样的景点花费更少。","Почему выбрать: станции метро с лифтами, бесплатный вход в музеи и гид для маленькой группы сохраняют те же места за меньшие деньги."],
"Trade-off: walking sits at the daily cap and the group sets the pace, not your family.":["取舍：步行达到每日上限，节奏由团队而非您的家人决定。","Компромисс: ходьба на пределе дневной нормы, а темп задаёт группа, а не ваша семья."],
"See why we chose these routes":["查看我们为什么选这些路线","Посмотреть, почему мы выбрали эти маршруты"],
"This site was not generated in one step. It follows a traceable process: research, persona, information architecture, user flow, wireframes, visual design, components, prototype, then a testing plan and iteration.":["这个网站不是一步生成的。它遵循可追溯的过程：研究、用户画像、信息架构、用户流程、线框图、视觉设计、组件、原型，然后是测试计划与迭代。","Этот сайт не был создан за один шаг. Он следует прослеживаемому процессу: исследование, персона, информационная архитектура, пользовательский сценарий, вайрфреймы, визуальный дизайн, компоненты, прототип, затем план тестирования и итерации."],
"See the design process":["查看设计过程","Посмотреть процесс проектирования"],
"Open the Figma file":["打开 Figma 文件","Открыть файл Figma"],
"Why choose it":["为什么选它","Почему выбрать"],
"Best for":["适合谁","Кому подходит"],
"Trade-off":["取舍","Компромисс"],
"Why it is in":["为什么入选","Почему включено"],
"Watch out":["注意事项","Обратите внимание"],
"Beijing has more sights than any family can see. The value here is the choosing: why these routes, who they suit, and what each one trades off — for Maria (38), her mother (68) and her daughter (6), 15–17 October 2026, walking at most 3.5 km a day.":["北京的景点比任何家庭能看完的都多。这里的价值在于选择：为什么是这些路线、适合谁、每条要做何取舍——为 Maria（38 岁）、她的母亲（68 岁）和女儿（6 岁），2026 年 10 月 15–17 日，每天步行最多 3.5 公里。","В Пекине достопримечательностей больше, чем успеет посмотреть любая семья. Ценность здесь — в выборе: почему эти маршруты, кому они подходят и чем каждый поступается — для Марии (38), её мамы (68) и дочери (6), 15–17 октября 2026 года, не более 3,5 км пешком в день."],
"The rules behind every choice":["每个选择背后的规则","Правила, стоящие за каждым выбором"],
"Walking budget first":["步行预算优先","Сначала бюджет ходьбы"],
"Sights are added only while the day stays under 3.5 km. Distance is a design limit, not an afterthought.":["只有当天步行保持在 3.5 公里以内时才添加景点。距离是设计限制，而不是事后考虑。","Достопримечательности добавляются, только пока день остаётся в пределах 3,5 км. Дистанция — это проектное ограничение, а не запоздалая мысль."],
"One anchor sight a day":["每天一个核心景点","Одна главная достопримечательность в день"],
"Each day has one headline sight and one lighter experience, so a tired afternoon never breaks the plan.":["每天有一个主景点和一个较轻松的体验，因此疲惫的下午不会打乱计划。","Каждый день — одна главная достопримечательность и одно лёгкое впечатление, поэтому усталый день никогда не ломает план."],
"Rests before distance":["休息先于距离","Отдых раньше дистанции"],
"Rest stops, toilets and shade are placed first; the route is drawn between them.":["休息点、卫生间和阴凉处先定位，路线在它们之间绘制。","Места отдыха, туалеты и тень размещаются первыми; маршрут прокладывается между ними."],
"Ticket difficulty counts":["订票难度也算数","Сложность покупки билетов учитывается"],
"A sight that is hard to book or far away must earn its place against an easier sight nearby.":["难以预订或距离远的景点，必须与附近更容易的景点竞争才能入选。","Достопримечательность, которую трудно забронировать или которая далеко, должна заслужить своё место в сравнении с более лёгкой рядом."],
"Three routes: why, who, and the trade-off":["三条路线：为什么、适合谁、取舍是什么","Три маршрута: почему, кому и какой компромисс"],
"Only three options, because ten options would push the hard work back onto the family.":["只有三个选项，因为十个选项会把难题推回给家庭。","Всего три варианта, потому что десять вариантов вернули бы трудную работу семье."],
"2.4 km / day":["2.4 公里/天","2,4 км/день"],
"3.2 km / day":["3.2 公里/天","3,2 км/день"],
"3.5 km / day":["3.5 公里/天","3,5 км/день"],
"Rests every 30 min":["每 30 分钟休息","Отдых каждые 30 минут"],
"Rests every 45 min":["每 45 分钟休息","Отдых каждые 45 минут"],
"The least walking of the three routes, a private car between sights, and the most rest stops. Transfers and queues are where a 68-year-old and a 6-year-old tire first, so this route spends money there instead of on more sights.":["三条路线中步行最少，景点间专车接送，休息点最多。换乘和排队是 68 岁长者和 6 岁孩子最先疲惫的地方，因此这条路线把钱花在那里，而不是更多景点上。","Меньше всего ходьбы из трёх маршрутов, личный автомобиль между достопримечательностями и больше всего остановок для отдыха. Переезды и очереди — то, где 68-летняя мама и 6-летняя дочь устают первыми, поэтому этот маршрут тратит деньги там, а не на дополнительные места."],
"A family whose first priority is energy: a tired arrival day, a mother who needs frequent sits, or anyone who would rather see fewer places well.":["以体力为第一优先的家庭：疲惫的抵达日、需要经常坐下的母亲，或宁愿少看几个地方也要看好的人。","Семья, для которой главное — силы: усталый день прибытия, мама, которой нужно часто садиться, или любой, кто предпочитает увидеть меньше мест, но хорошо."],
"The highest price, and deliberately fewer sights. You give up wandering time in the hutongs to protect the pace.":["价格最高，景点也特意更少。您放弃在胡同漫步的时间，以保护节奏。","Самая высокая цена и намеренно меньше достопримечательностей. Вы отказываетесь от времени прогулок по хутунам ради темпа."],
"The cultural core in three days — Forbidden City, Temple of Heaven with hutongs, and a museum morning — with a bilingual family guide who handles timed tickets, entrances and pacing so Maria does not have to.":["三天的文化核心——故宫、天坛与胡同、博物馆之晨——双语家庭导游负责分时门票、入口和节奏，Maria 无需操心。","Культурное ядро за три дня — Запретный город, Храм Неба с хутунами и утро в музее — с двуязычным семейным гидом, который берёт на себя билеты по времени, входы и темп, чтобы Марии не приходилось."],
"This family on 15–17 October: it is the default recommendation because it fits the 3.5 km cap with room to spare and still feels like a real Beijing trip.":["10 月 15–17 日的这个家庭：这是默认推荐，因为它在 3.5 公里上限内仍有余量，同时依然像一次真正的北京之旅。","Эта семья 15–17 октября: это рекомендация по умолчанию, потому что она укладывается в предел 3,5 км с запасом и при этом ощущается как настоящее путешествие по Пекину."],
"Walking is close to the limit, so the plan depends on starting the main sight in the morning and keeping afternoons free.":["步行接近上限，因此计划依赖于上午参观主景点，下午保持自由。","Ходьба близка к пределу, поэтому план зависит от утреннего начала главной достопримечательности и свободных дней после обеда."],
"The same headline sights for ¥580 less than Balanced: metro stations chosen for lifts, free museum entries, and a small-group guide instead of a private one. Step-free routing is kept, comfort extras are not.":["同样的主景点，比均衡路线便宜 ¥580：选择有电梯的地铁站、博物馆免费入场、小团导游而非私人导游。保留无台阶路线，不保留舒适附加项。","Те же главные достопримечательности на ¥580 дешевле, чем сбалансированный маршрут: станции метро, выбранные ради лифтов, бесплатный вход в музеи и гид для маленькой группы вместо личного. Маршрут без ступеней сохраняется, дополнительные удобства — нет."],
"A family watching the budget whose mother is comfortable on the metro and whose daughter can manage a group pace.":["注重预算的家庭，母亲能舒适地乘地铁，女儿能跟上团队节奏。","Семья, следящая за бюджетом, чья мама комфортно ездит в метро, а дочь справляется с групповым темпом."],
"Walking sits exactly at the 3.5 km cap and the group, not your family, sets the timing. There is the least slack if someone is tired.":["步行正好达到 3.5 公里上限，时间由团队而非您的家人决定。如果有人疲惫，余量最少。","Ходьба ровно на пределе 3,5 км, а расписание задаёт группа, а не ваша семья. Запаса на случай усталости меньше всего."],
"Compare the three routes":["比较三条路线","Сравнить три маршрута"],
"Change my needs first":["先调整我的需求","Сначала изменить мои потребности"],
"Why these sights — and why one is left out":["为什么选这些景点——以及为什么舍弃一个","Почему эти достопримечательности — и почему одна оставлена в стороне"],
"Chosen first":["首选","Выбрано первым"],
"The one sight a first-time family should not miss, and it is central, so transfers stay short. Our Day 1 plan uses a step-free entrance and a 2.1 km route with a rest and toilets halfway.":["初次到访的家庭不应错过的景点，且位于市中心，换乘短。我们的第 1 天计划使用无台阶入口和 2.1 公里路线，中途有休息与卫生间。","Та самая достопримечательность, которую семья, приехавшая впервые, не должна пропустить, и она в центре, поэтому переезды короткие. Наш план первого дня использует вход без ступеней и маршрут 2,1 км с отдыхом и туалетами на полпути."],
"It is large and ticketed by time slot, with security queues. Book through official channels as early as they allow, carry the ID used for booking, and never pair it with a second big sight the same day.":["它面积大、按时段售票，还有安检排队。请尽早通过官方渠道预订，携带预订所用证件，同一天不要再搭配第二个大景点。","Он большой, билеты по временным слотам, с очередями на досмотр. Бронируйте через официальные каналы как можно раньше, берите документ, использованный для бронирования, и никогда не сочетайте его со второй большой достопримечательностью в тот же день."],
"Chosen for the morning":["为清晨而选","Выбрано ради утра"],
"A park first and a monument second: flatter paths, shade, benches, and local seniors doing morning tai chi. For a 68-year-old it is the gentlest headline sight; for a 6-year-old there is space to move.":["首先是公园，其次是古迹：平坦小路、树荫、长椅，还有本地长者晨练太极。对 68 岁长者来说这是最温和的主景点；对 6 岁孩子来说有活动空间。","Сначала парк, потом памятник: более ровные дорожки, тень, скамейки и местные пожилые люди, делающие утреннее тайцзи. Для 68-летней мамы это самая лёгкая главная достопримечательность; для 6-летней дочери есть место подвигаться."],
"Its value is in the morning atmosphere, so it earns an early start on Day 2 rather than an afternoon slot.":["它的价值在于清晨氛围，因此值得第 2 天早出发，而不是安排在下午。","Его ценность — в утренней атмосфере, поэтому он заслуживает раннего начала во второй день, а не дневного слота."],
"Chosen, but as a choice":["入选，但作为选择题","Выбрано, но как выбор"],
"Lakeside scenery with a low-effort loop: you can enjoy Kunming Lake without climbing to every hall. It is the best nature option that still works at a gentle pace.":["湖边风光，轻松环线：无需爬遍每座殿宇也能欣赏昆明湖。这是仍能以舒缓节奏进行的最佳自然选项。","Приозёрные пейзажи с лёгким маршрутом: озером Куньмин можно наслаждаться, не поднимаясь к каждому залу. Это лучший вариант природы, который всё ещё работает в спокойном темпе."],
"It sits away from the centre, so it costs half a day in travel. In a three-day trip it competes with the museum morning — we recommend picking one, not squeezing both.":["它远离市中心，往返要花半天。在三天行程中它与博物馆之晨竞争——我们建议二选一，不要硬挤两个。","Он находится вдали от центра, поэтому дорога занимает полдня. В трёхдневной поездке он конкурирует с утром в музее — мы рекомендуем выбрать одно, а не втискивать оба."],
"Great Wall":["长城","Великая Китайская стена"],
"Deliberately not in the 3-day core":["特意不放入三天核心行程","Намеренно не в трёхдневном ядре"],
"Iconic, but far from the centre, with slopes and steps even where a cable car helps. For three days, a 3.5 km walking cap, a 68-year-old and a 6-year-old, it would consume the energy budget of the whole trip.":["标志性景点，但远离市中心，即使有缆车也有坡道和台阶。对于三天、3.5 公里步行上限、68 岁长者和 6 岁孩子，它会耗尽整趟旅行的体力预算。","Знаменитая, но далеко от центра, со склонами и ступенями даже там, где помогает канатная дорога. За три дня, при пределе ходьбы 3,5 км, с 68-летней мамой и 6-летней дочерью она съела бы энергетический бюджет всей поездки."],
"Add it only with a fourth day or on the Comfort Route with a private car, choose a gentler section, and check cable-car operation and weather on official channels before you go.":["只有增加第四天或在舒适路线乘专车时才加入，选择较平缓的路段，出发前通过官方渠道查看缆车运行与天气。","Добавляйте её только с четвёртым днём или на комфортном маршруте с личным автомобилем, выбирайте более лёгкий участок и проверяйте работу канатной дороги и погоду в официальных каналах перед поездкой."],
"Hutongs":["胡同","Хутуны"],
"Chosen for everyday Beijing":["为日常北京而选","Выбраны ради повседневного Пекина"],
"Old lanes show how Beijing lives, not only how it ruled: breakfast stalls, courtyards, neighbours. A rickshaw option means the experience does not have to cost walking distance.":["老巷展示北京如何生活，而不只是如何统治：早餐摊、院落、邻里。人力车选项意味着这种体验不必消耗步行距离。","Старые переулки показывают, как Пекин живёт, а не только как он правил: завтрачные лавки, дворы, соседи. Вариант с рикшей означает, что это впечатление не обязано стоить дистанции ходьбы."],
"Some lanes are uneven, so we stay on main lanes, keep the walk short, and agree any rickshaw price before setting off.":["有些巷子不平坦，因此我们走主巷、缩短步行，并在出发前谈好人力车价格。","Некоторые переулки неровные, поэтому мы держимся главных, делаем прогулку короткой и договариваемся о цене рикши до отправления."],
"How long do you need?":["需要多长时间？","Сколько времени нужно?"],
"Half a day":["半天","Полдня"],
"One anchor sight, done gently":["一个核心景点，慢慢看","Одна главная достопримечательность, не спеша"],
"Temple of Heaven in the morning, or a hutong walk with lunch. One sight plus a proper rest beats two sights rushed.":["上午去天坛，或胡同漫步加午餐。一个景点加一次真正的休息，胜过匆忙赶两个景点。","Храм Неба утром или прогулка по хутунам с обедом. Одна достопримечательность и полноценный отдых лучше двух впопыхах."],
"One day":["一天","Один день"],
"The Forbidden City, with an early finish":["故宫，早点结束","Запретный город, с ранним завершением"],
"Morning entry, lunch nearby, free afternoon. A single full day should still end before everyone is exhausted.":["上午入场，附近午餐，下午自由。即使只有一整天，也应在所有人筋疲力尽前结束。","Утренний вход, обед рядом, свободный день после обеда. Даже один полный день должен заканчиваться до того, как все выдохнутся."],
"Two to three days":["两到三天","Два-три дня"],
"This trip: 15–17 October":["本次行程：10 月 15–17 日","Эта поездка: 15–17 октября"],
"Forbidden City, then Temple of Heaven with hutongs, then a museum morning or the Summer Palace. Each day has one anchor and one lighter experience.":["故宫，然后天坛与胡同，然后博物馆之晨或颐和园。每天有一个核心景点和一个较轻松的体验。","Запретный город, затем Храм Неба с хутунами, затем утро в музее или Летний дворец. Каждый день — одна главная достопримечательность и одно лёгкое впечатление."],
"Four days":["四天","Четыре дня"],
"Add depth, not speed":["增加深度，而不是速度","Добавляйте глубину, а не скорость"],
"The fourth day is where the Great Wall or the Summer Palace fits without stealing rest from the other days. Extra time buys slack, not a longer checklist.":["第四天可以安排长城或颐和园，而不占用其他日子的休息。额外时间买的是余量，而不是更长的清单。","Четвёртый день — то место, куда помещаются Великая Китайская стена или Летний дворец, не отнимая отдых у других дней. Дополнительное время покупает запас, а не более длинный список."],
"Practical information":["实用信息","Практическая информация"],
"How to get there":["如何前往","Как добраться"],
"Prefer metro stations with lifts, or a taxi or private car door to door when energy matters more than price. Check lift status and step-free entrances before the day, not at the gate.":["优先选择有电梯的地铁站，或在体力比价格更重要时乘出租车或专车门到门。提前查看电梯状态和无台阶入口，而不是到了门口才看。","Предпочитайте станции метро с лифтами, а когда силы важнее цены — такси или личный автомобиль от двери до двери. Проверяйте работу лифтов и входы без ступеней заранее, а не у входа."],
"Tickets and booking":["门票与预订","Билеты и бронирование"],
"Popular sights use timed, advance booking through official channels, and museums may need a reservation too. Book early, keep the booking ID with you, and treat any unofficial seller with caution.":["热门景点通过官方渠道分时提前预订，博物馆也可能需要预约。尽早预订，随身携带预订证件，对任何非官方卖家保持谨慎。","Популярные достопримечательности используют бронирование по времени через официальные каналы, а музеям тоже может понадобиться бронь. Бронируйте рано, держите документ бронирования при себе и осторожно относитесь к неофициальным продавцам."],
"Opening hours":["开放时间","Часы работы"],
"Hours vary by season and some sights close on certain days, so this page does not print exact times. Check the official site or app for your date before you plan the morning around it.":["开放时间随季节变化，有些景点在特定日子闭馆，因此本页不刊登确切时间。在围绕它安排上午之前，请查看官方网站或应用确认您的日期。","Часы меняются по сезонам, а некоторые места закрыты в отдельные дни, поэтому эта страница не печатает точное время. Проверьте официальный сайт или приложение на вашу дату, прежде чем планировать вокруг него утро."],
"Opening hours, ticket rules and prices change. Always confirm on the official site or app for the sight before you travel.":["开放时间、订票规则和价格会变化。出行前务必在景点官方网站或应用上确认。","Часы работы, правила билетов и цены меняются. Всегда подтверждайте на официальном сайте или в приложении достопримечательности перед поездкой."],
"Where to stay, and why":["住在哪里，为什么","Где остановиться и почему"],
"Near the centre, Dongcheng side":["市中心附近，东城一侧","Рядом с центром, сторона Дунчэн"],
"Shortest transfers to the Forbidden City and hutongs, which protects the walking budget. The trade-off is price: central family rooms cost more.":["到故宫和胡同的换乘最短，保护步行预算。取舍是价格：市中心家庭房更贵。","Самые короткие переезды к Запретному городу и хутунам, что защищает бюджет ходьбы. Компромисс — цена: семейные номера в центре стоят дороже."],
"Near the Temple of Heaven":["天坛附近","Рядом с Храмом Неба"],
"Quieter streets and a park for gentle mornings, usually kinder on price. The trade-off is a longer ride to the Forbidden City on Day 1.":["街道更安静，有公园可供舒缓的清晨，价格通常更友好。取舍是第 1 天去故宫的路程更长。","Более тихие улицы и парк для спокойных утр, обычно добрее по цене. Компромисс — более долгая поездка к Запретному городу в первый день."],
"By a metro interchange with lifts":["有电梯的地铁换乘站旁","У пересадочной станции метро с лифтами"],
"The practical choice if the budget matters: one lift station near the hotel keeps every day step-free. Check the hotel itself for a step-free entrance, a lift, a family room and breakfast before booking.":["预算重要时的实用选择：酒店附近一个有电梯的车站让每一天都无台阶。预订前查看酒店本身是否有无台阶入口、电梯、家庭房和早餐。","Практичный выбор, если важен бюджет: одна станция с лифтом рядом с отелем сохраняет каждый день без ступеней. Перед бронированием проверьте сам отель: вход без ступеней, лифт, семейный номер и завтрак."],
"Questions families ask before choosing":["家庭在选择前常问的问题","Вопросы, которые семьи задают перед выбором"],
"Is the Great Wall worth it in only three days?":["只有三天，长城值得去吗？","Стоит ли Великая Китайская стена при всего трёх днях?"],
"For this family, usually not. It is a long transfer plus slopes, and it would use up the energy the other two days need. With a fourth day, or on the Comfort Route with a private car and a cable car, it becomes a good choice instead of a punishing one.":["对这个家庭来说，通常不值得。路程长加坡道，会耗尽另外两天需要的体力。有第四天，或在舒适路线乘专车和缆车时，它就成为好选择，而不是折磨。","Для этой семьи обычно нет. Это долгий переезд плюс склоны, и она израсходует силы, нужные другим двум дням. С четвёртым днём или на комфортном маршруте с личным автомобилем и канатной дорогой она становится хорошим выбором, а не наказанием."],
"What if my mother is tired in the middle of the day?":["如果我妈妈中途累了怎么办？","Что, если мама устанет в середине дня?"],
"The plan already assumes it: rests every 30 to 45 minutes, one anchor sight per day, and free afternoons. Drop the lighter second experience first — the route is built so the day still works without it.":["计划已经考虑了这一点：每 30 到 45 分钟休息、每天一个核心景点、下午自由。先放弃较轻松的第二个体验——路线设计为没有它这一天依然成立。","План уже это предполагает: отдых каждые 30–45 минут, одна главная достопримечательность в день и свободные дни после обеда. Сначала откажитесь от второго лёгкого впечатления — маршрут построен так, что день работает и без него."],
"What if Forbidden City tickets sell out?":["如果故宫门票售罄怎么办？","Что, если билеты в Запретный город распроданы?"],
"Book through official channels as early as they allow. If your slot is gone, swap Day 1 and Day 2 rather than buying from an unofficial seller, and let the guide re-time the rest of the plan.":["尽早通过官方渠道预订。如果您的时段没了，交换第 1 天和第 2 天，而不是从非官方卖家购买，并让导游重新安排其余计划的时间。","Бронируйте через официальные каналы как можно раньше. Если ваш слот исчез, поменяйте первый и второй дни местами, а не покупайте у неофициального продавца, и позвольте гиду перестроить остальной план."],
"What happens on a rainy day?":["雨天怎么办？","Что происходит в дождливый день?"],
"Swap the museum morning into the rainy slot and move the park or hutong time to a dry day. That is why the three days are ordered by flexibility, not only by fame.":["把博物馆之晨换到雨天时段，把公园或胡同时间移到晴天。这就是三天按灵活性而非仅按知名度排序的原因。","Перенесите утро в музее на дождливый слот, а время в парке или хутунах — на сухой день. Поэтому три дня упорядочены по гибкости, а не только по известности."],
"How much walking is it, really?":["到底要走多少路？","Сколько ходьбы на самом деле?"],
"Every route stays at or under 3.5 km a day: Comfort 2.4 km, Balanced 3.2 km, Budget-Smart 3.5 km. The itinerary shows each day separately — 2.1 km, 2.8 km and 1.6 km — so you can judge the hardest day before booking.":["每条路线每天不超过 3.5 公里：舒适 2.4 公里、均衡 3.2 公里、省钱 3.5 公里。行程单分别显示每一天——2.1 公里、2.8 公里和 1.6 公里——因此您可以在预订前判断最难的一天。","Каждый маршрут — не более 3,5 км в день: комфортный 2,4 км, сбалансированный 3,2 км, экономный 3,5 км. Маршрут показывает каждый день отдельно — 2,1 км, 2,8 км и 1,6 км — чтобы вы могли оценить самый трудный день до бронирования."],
"Will a 6-year-old be bored?":["6 岁孩子会无聊吗？","Не будет ли 6-летней дочери скучно?"],
"Each day mixes one famous sight with something active or tasty: tai chi in the park, a rickshaw ride, a children’s discovery corner, and lunch chosen for families. Shorter sights, more variety, earlier finishes.":["每天把一个著名景点与活动或美食搭配：公园太极、人力车、儿童探索角，以及为家庭挑选的午餐。景点更短、种类更多、结束更早。","Каждый день сочетает одну известную достопримечательность с чем-то активным или вкусным: тайцзи в парке, поездку на рикше, детский уголок открытий и обед, выбранный для семей. Короче места, больше разнообразия, раньше завершение."],
"How this was designed":["这是如何设计的","Как это было спроектировано"],
"How this prototype was made":["这个原型是如何做成的","Как был сделан этот прототип"],
"A traceable path from research to a working website, so the design decisions can be checked, not only the final screens admired.":["一条从研究到可用网站的可追溯路径，因此设计决策可以被核查，而不只是欣赏最终界面。","Прослеживаемый путь от исследования до работающего сайта, чтобы дизайнерские решения можно было проверить, а не только восхищаться финальными экранами."],
"See the design file":["查看设计文件","Посмотреть файл дизайна"],
"Desktop and mobile prototype frames, the traceable chain from User Journey to Page Flow to grey UX mock to final UI, the design process and the components and specification live in the Figma file for this project.":["桌面与手机原型框架、从用户旅程到页面流程到灰度 UX 模型再到最终 UI 的可追溯链、设计过程以及组件与规范，都在本项目的 Figma 文件中。","Кадры прототипа для компьютера и телефона, прослеживаемая цепочка от пользовательского путешествия к потоку страниц, серому UX-макету и финальному интерфейсу, процесс проектирования, а также компоненты и спецификация находятся в файле Figma этого проекта."],
"From research to prototype":["从研究到原型","От исследования до прототипа"],
"Research":["研究","Исследование"],
"Course brief, Beijing sights, and the constraints of travelling with a senior and a child: walking limits, rests, toilets, ticket difficulty. Visual references were collected on the course Pinterest board before any screen was drawn.":["课程要求、北京景点，以及与长者和孩子同行的限制：步行上限、休息、卫生间、订票难度。在绘制任何界面之前，视觉参考已收集在课程 Pinterest 画板上。","Задание курса, достопримечательности Пекина и ограничения путешествия с пожилым человеком и ребёнком: пределы ходьбы, отдых, туалеты, сложность билетов. Визуальные референсы были собраны на доске Pinterest курса до того, как был нарисован хоть один экран."],
"Persona":["用户画像","Персона"],
"One concrete family anchors every decision: Maria Lindqvist, 38, from Stockholm, with her mother (68) and daughter (6), in Beijing on 15–17 October 2026, walking at most 3.5 km a day. If a screen does not help her choose, it does not belong.":["一个具体的家庭锚定每个决策：Maria Lindqvist，38 岁，来自斯德哥尔摩，与母亲（68 岁）和女儿（6 岁）在 2026 年 10 月 15–17 日到北京，每天步行最多 3.5 公里。如果一个界面不能帮助她选择，它就不该存在。","Одна конкретная семья закрепляет каждое решение: Мария Линдквист, 38 лет, из Стокгольма, с мамой (68) и дочерью (6), в Пекине 15–17 октября 2026 года, не более 3,5 км пешком в день. Если экран не помогает ей выбирать, ему здесь не место."],
"Information architecture":["信息架构","Информационная архитектура"],
"Content is organised around choosing, not listing: needs first, then only three routes, then the itinerary, booking, payment protection, the trip itself, and support. Smarter choices explains the reasoning behind the routes.":["内容围绕选择而非罗列组织：先需求，然后只有三条路线，接着行程、预订、付款保障、行程本身和支持。更明智的选择解释路线背后的理由。","Контент организован вокруг выбора, а не списка: сначала потребности, затем только три маршрута, потом маршрут по дням, бронирование, защита оплаты, сама поездка и поддержка. Более разумный выбор объясняет логику маршрутов."],
"User flow":["用户流程","Пользовательский сценарий"],
"Planner, route options, itinerary detail, tickets and guide, provider verification, escrow payment, confirmation, My Trips, completion and review, and support with a refund tracker. Every step answers the question the previous step raises.":["规划、路线选项、行程详情、门票与导游、服务商核查、托管付款、确认、我的行程、完成与评价，以及带退款追踪的支持。每一步都回答上一步提出的问题。","Планировщик, варианты маршрутов, детали маршрута, билеты и гид, проверка поставщика, оплата через эскроу, подтверждение, мои поездки, завершение и отзыв, а также поддержка с трекером возврата. Каждый шаг отвечает на вопрос, который ставит предыдущий."],
"Wireframes":["线框图","Вайрфреймы"],
"The work is traceable in Figma step by step: User Journey and business process, then Page Flow with phase titles and call-to-action text only, then grey UX mock composition with no final text, then the final UI. Each screen can be followed back to the decision before it.":["工作在 Figma 中逐步可追溯：用户旅程与业务流程，然后只有阶段标题和行动号召文本的页面流程，然后没有最终文本的灰度 UX 模型构图，然后最终 UI。每个界面都能追溯到之前的决策。","Работа прослеживается в Figma шаг за шагом: пользовательское путешествие и бизнес-процесс, затем поток страниц только с названиями фаз и текстом призыва к действию, затем серая UX-композиция без финального текста, затем финальный интерфейс. Каждый экран можно проследить до предыдущего решения."],
"Visual design":["视觉设计","Визуальный дизайн"],
"The UI is built over the Ant Design design system, adapted with only a few colours — deep teal, warm sand and an orange call to action — plus large readable type and high contrast, because the audience includes a 68-year-old reading on a phone.":["UI 基于 Ant Design 设计系统构建，只用少数颜色适配——深青、暖沙和橙色行动号召——加上大号易读字体和高对比度，因为受众包括在手机上阅读的 68 岁长者。","Интерфейс построен поверх дизайн-системы Ant Design, адаптированной лишь несколькими цветами — глубоким бирюзовым, тёплым песочным и оранжевым призывом к действию — плюс крупный читаемый шрифт и высокий контраст, потому что аудитория включает 68-летнюю маму, читающую с телефона."],
"Components and specification":["组件与规范","Компоненты и спецификация"],
"Buttons, chips, cards, steppers, route cards, timelines and the escrow tracker follow Ant Design component patterns as reusable components with defined states, documented with the design specification in Figma.":["按钮、标签、卡片、步进器、路线卡、时间线和托管追踪遵循 Ant Design 组件模式，作为有明确状态的可复用组件，并与设计规范一起记录在 Figma 中。","Кнопки, чипы, карточки, степперы, карточки маршрутов, временные шкалы и трекер эскроу следуют паттернам компонентов Ant Design как переиспользуемые компоненты с определёнными состояниями, задокументированные со спецификацией дизайна в Figma."],
"Prototype":["原型","Прототип"],
"The Figma prototype covers desktop and mobile. This website is the working version of the same flow, with hash routing so every view can be opened and shared directly.":["Figma 原型涵盖桌面与手机。这个网站是同一流程的可用版本，采用 hash 路由，每个视图都能直接打开和分享。","Прототип Figma охватывает компьютер и телефон. Этот сайт — рабочая версия того же сценария, с hash-маршрутизацией, чтобы каждый вид можно было открыть и поделиться напрямую."],
"Testing plan and iteration":["测试计划与迭代","План тестирования и итерации"],
"Planned checks are task-based: can a first-time visitor explain why Balanced is recommended, find the walking distance for Day 2, and complete booking without help. Findings will be recorded as design changes, not invented results.":["计划的检查基于任务：初次访客能否解释为什么推荐均衡路线、找到第 2 天的步行距离、并在无帮助下完成预订。发现将记录为设计变更，而不是编造的结果。","Запланированные проверки основаны на задачах: может ли посетитель впервые объяснить, почему рекомендуется сбалансированный маршрут, найти дистанцию ходьбы второго дня и завершить бронирование без помощи. Находки будут записаны как изменения дизайна, а не выдуманные результаты."],
"Aligned with the course task":["与课程任务对齐","Согласовано с заданием курса"],
"Non-standard inspiration, adapted":["非标准灵感，适配后应用","Нестандартное вдохновение, адаптированное"],
"The course points to recent non-standard work — augmented reality, film-like interactive sites, and award galleries such as the Webby Awards. We borrow two ideas, each marked in Figma at the screen where it applies: AR step-free navigation with rest stops on the My Trips screen, and a cinematic travel-poster moment on the trip-complete screen. We differ where our users require it: no gesture-heavy spectacle or autoplay, because a 68-year-old and a 6-year-old need large type, calm pacing and never more than three choices.":["课程指向近期的非标准作品——增强现实、电影式互动网站，以及 Webby Awards 等奖项画廊。我们借用两个想法，每个都在 Figma 中标注于应用的界面：我的行程界面的 AR 无台阶导航与休息点，以及行程完成界面的电影式旅行海报时刻。我们在用户需要处不同：没有手势繁重的奇观或自动播放，因为 68 岁长者和 6 岁孩子需要大字体、平静节奏和永不超过三个选项。","Курс указывает на недавние нестандартные работы — дополненную реальность, интерактивные сайты в духе кино и галереи наград, такие как Webby Awards. Мы заимствуем две идеи, каждая отмечена в Figma на экране, где она применяется: AR-навигацию без ступеней с местами отдыха на экране моих поездок и кинематографичный момент туристического плаката на экране завершения поездки. Мы отличаемся там, где требуют наши пользователи: никакого зрелища с жестами или автоплея, потому что 68-летней маме и 6-летней дочери нужны крупный шрифт, спокойный темп и никогда не больше трёх вариантов."],
"Post-delivery testing and data (plan)":["交付后测试与数据（计划）","Тестирование и данные после доставки (план)"],
"Planned, not yet run, and annotated in Figma with arrows to the exact screen: A/B tests on route-card order and choice wording; product logs and web analytics to see where families leave the planner; a short survey after the trip; and benchmark usability tasks, such as explaining why Balanced is recommended. Results will be reported as measured, not assumed.":["计划中，尚未运行，并在 Figma 中用箭头标注到确切界面：路线卡顺序与选择措辞的 A/B 测试；产品日志与网站分析，查看家庭在哪里离开规划；行程后的简短调查；以及基准可用性任务，例如解释为什么推荐均衡路线。结果将按实测报告，而不是假设。","Запланировано, ещё не проведено и аннотировано в Figma стрелками к точному экрану: A/B-тесты порядка карточек маршрутов и формулировок выбора; логи продукта и веб-аналитика, чтобы видеть, где семьи покидают планировщик; короткий опрос после поездки; и эталонные задачи юзабилити, например объяснить, почему рекомендуется сбалансированный маршрут. Результаты будут сообщаться как измеренные, а не предполагаемые."],
"Users, business process, value":["用户、业务流程、价值","Пользователи, бизнес-процесс, ценность"],
"Target users are three-generation international families. The business process runs planner, guide and tickets, escrow payment, trip, completion and review, inside a wider system of official ticket channels, metro lifts, maps and guide messaging. Value Canvas view: strengths are visible choice reasoning and a walking cap; improvements needed are real ticket availability, live lift status, and testing with real seniors.":["目标用户是三代同行的国际家庭。业务流程包括规划、导游与门票、托管付款、行程、完成与评价，处于官方订票渠道、地铁电梯、地图和导游消息的更广系统中。Value Canvas 视角：优势是可见的选择理由和步行上限；需要改进的是真实门票供应、实时电梯状态，以及与真实长者的测试。","Целевые пользователи — международные семьи трёх поколений. Бизнес-процесс идёт через планировщик, гида и билеты, оплату через эскроу, поездку, завершение и отзыв, внутри более широкой системы официальных каналов билетов, лифтов метро, карт и сообщений гида. Взгляд Value Canvas: сильные стороны — видимое обоснование выбора и предел ходьбы; нужны улучшения — реальная доступность билетов, живой статус лифтов и тестирование с реальными пожилыми людьми."],
"What changed along the way":["过程中改变了什么","Что изменилось по пути"],
"Real photos replaced placeholders":["真实照片替换了占位图","Настоящие фотографии заменили заглушки"],
"Sight cards and the hero now use real photographs of the Forbidden City, Temple of Heaven, Summer Palace, Great Wall and hutongs, so families can judge places visually.":["景点卡片和主视觉现在使用故宫、天坛、颐和园、长城和胡同的真实照片，家庭可以直观判断地点。","Карточки достопримечательностей и главный экран теперь используют настоящие фотографии Запретного города, Храма Неба, Летнего дворца, Великой Китайской стены и хутунов, чтобы семьи могли оценивать места визуально."],
"Three languages made real":["三语做真","Три языка сделаны настоящими"],
"English, Chinese and Russian now translate every view, the navigation and the footer, and the choice is remembered between visits.":["英语、中文和俄语现在翻译每个视图、导航和页脚，选择会在访问之间记住。","Английский, китайский и русский теперь переводят каждый вид, навигацию и подвал, а выбор запоминается между визитами."],
"Mobile version added":["增加了手机版","Добавлена мобильная версия"],
"The Figma file gained a matching mobile prototype, and this site collapses to one column with large tap targets on small screens.":["Figma 文件增加了配套的手机原型，这个网站在小屏幕上折叠为一列，带大点击目标。","Файл Figma получил соответствующий мобильный прототип, а этот сайт на маленьких экранах сворачивается в одну колонку с большими зонами нажатия."],
"Choice reasoning made visible":["选择理由变得可见","Обоснование выбора сделано видимым"],
"Teacher feedback asked why these routes, not only where to go. The Smarter choices page now states the why, the who and the trade-off for every route and sight.":["老师反馈询问为什么是这些路线，而不只是去哪里。更明智的选择页面现在为每条路线和每个景点说明为什么、适合谁和取舍。","Обратная связь учителя спрашивала, почему эти маршруты, а не только куда пойти. Страница более разумного выбора теперь указывает почему, кому и какой компромисс для каждого маршрута и достопримечательности."],
"Read the smarter choices":["阅读更明智的选择","Читать более разумный выбор"],
"About and accessibility":["关于与无障碍","О нас и доступность"]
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
  choices: viewChoices, process: viewProcess,
};
const TITLES = { home:"Home", planner:"AI Planner", routes:"Route options", itinerary:"Itinerary detail",
  booking:"Booking", verify:"Provider verification", wallet:"Wallet, escrow & insurance",
  confirmation:"Order confirmation", trips:"My Trips", complete:"Trip complete",
  support:"Support", about:"About & Accessibility",
  choices:"Smarter choices", process:"Design process" };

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
