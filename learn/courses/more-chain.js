(function (L) {
'use strict';
const { more, fmt, rs, pct, cdf, pdf, inv } = L;
const s1 = (v, d = 1) => fmt(v, v % 1 ? d : 0);

more('logistics', {
  total: {
    w: s => { const f = n => s.T / Math.sqrt(n) + s.I * Math.sqrt(n) + s.F * n, r = Math.sqrt(s.n); let b = 1; for (let i = 1; i < 30; i++) if (f(i) < f(b)) b = i; return [`Delivery with ${s.n}: ${s.T} ÷ √${s.n} = ${fmt(s.T / r, 1)}.`, `Stock: ${s.I} × √${s.n} = ${fmt(s.I * r, 1)}. Buildings: ${s.F} × ${s.n} = ${s.F * s.n}.`, `Total = ${fmt(f(s.n), 1)} lakh.`, `Repeat for 1, 2, 3 and so on. The lowest total is ${fmt(f(b), 1)} lakh with ${b} warehouse${b > 1 ? 's' : ''}.`]; },
    m: ['Letting each department cut its own cost. The total can go up.', 'Leaving out lost sales when the service gets slower.'],
    z: [['Fewer warehouses usually mean:', 'Less stock and longer delivery trips', 'More stock and shorter trips', 'Less stock and shorter trips', 'Pooling saves stock, but customers are farther away.'], ['A cheaper carrier is slower by 5 days. What rises?', 'Stock on the way', 'Freight', 'Rent', 'Goods spend more days in transit.']] },
  service: {
    w: s => { const z = inv(s.p / 100), ss = z * s.s * Math.sqrt(s.l); return [`${s1(s.p)}% service means z = ${fmt(z, 3)}.`, `Uncertainty during the wait = ${s.s} × √${s.l} = ${fmt(s.s * Math.sqrt(s.l), 1)}.`, `Safety stock = ${fmt(z, 3)} × ${fmt(s.s * Math.sqrt(s.l), 1)} = ${fmt(ss, 1)}.`, `Cost a year = ${fmt(ss, 1)} × ${rs(s.h)} = ${rs(ss * s.h)}.`]; },
    m: ['Promising 99.9% on every item.', 'Reading 95% as "95 of 100 customers served". Here it means 95 of 100 order cycles without a stock-out.'],
    z: [['Lead time is 4 times longer. The safety stock becomes:', '2 times', '4 times', '16 times', 'It follows the square root.'], ['From 95% to 99% the z value goes from 1.64 to 2.33. The extra stock is:', 'About 41%', 'About 4%', 'About 99%', '2.33 ÷ 1.64 = 1.41.']] },
  landed: {
    w: s => { const du = s.d / 100 * (s.p + s.f), st = .2 / 365 * s.t * s.p, t = s.p + s.f + du + st + 10; return [`Price ₹${s.p} + freight ₹${s.f} = ₹${s.p + s.f}.`, `Duty: ${s.d}% of ${s.p + s.f} = ₹${fmt(du, 1)}.`, `Money tied up on the way: ${s.p} × 20% × ${s.t} ÷ 365 = ₹${fmt(st, 1)}. Checks ₹10.`, `Landed cost = ₹${fmt(t, 1)}. The local supplier lands at about ₹511.`]; },
    m: ['Comparing the quotes only.', 'Forgetting claims, delays and rush air freight when the ship is late.'],
    z: [['Price 200, freight 30, duty 10% on both. The cost so far:', '₹253', '₹250', '₹230', '230 + 23 = 253.'], ['Which cost grows with the days on the way?', 'Money tied up in stock', 'Duty', 'The quoted price', 'You pay earlier than you can sell.']] },
  newsvendor: {
    w: s => { const cu = s.p - s.c, co = s.c - s.v, r = cu / (cu + co), z = inv(r); return [`A missed sale loses ${s.p} − ${s.c} = ₹${cu}. A leftover loses ${s.c} − ${s.v} = ₹${co}.`, `Best chance of not selling out = ${cu} ÷ (${cu} + ${co}) = ${fmt(r, 2)}.`, `This is z = ${fmt(z, 2)}.`, `Best order = 200 ${z < 0 ? '−' : '+'} ${fmt(Math.abs(z), 2)} × 50 = ${fmt(200 + z * 50)}.`]; },
    m: ['Ordering the average "to be fair".', 'Using it for goods that you can reorder tomorrow.'],
    z: [['A missed sale costs ₹90 and a leftover ₹10. You should stock:', 'Far above the average', 'The average', 'Below the average', '90 ÷ 100 = 0.90, so cover 90% of the cases.'], ['The clearance price rises. The best order:', 'Rises', 'Falls', 'Stays', 'A leftover hurts less.']] },
  bullwhip: {
    w: s => { const x = 1 + 2 * s.l / s.p + 2 * (s.l / s.p) ** 2; return [`One step multiplies the variance by 1 + 2 × ${s.l} ÷ ${s.p} + 2 × (${s.l} ÷ ${s.p})² = ${fmt(x, 2)}.`, `The swing grows by √${fmt(x, 2)} = ${fmt(Math.sqrt(x), 2)}.`, `Three steps, each reading only the orders below: ${fmt(x, 2)}^1.5 = ${fmt(x ** 1.5, 1)} times.`, 'The picture shows one random case, so it differs a little from the formula.']; },
    m: ['Blaming the last person who placed a large order.', 'Monthly targets and end-of-month discounts. They create the swings.'],
    z: [['Which one reduces the bullwhip effect?', 'Sharing shop sales with the factory', 'Larger discounts at month end', 'Ordering once in two months', 'Everybody plans from the same real demand.'], ['Customers buy evenly, but factory orders jump. The cause lies:', 'In how the chain orders', 'With the customers', 'In the weather', 'The demand itself is steady.']] },
  squareroot: {
    w: s => [`Safety stock grows with the square root of the number of places.`, `Factor = √(${s.b} ÷ ${s.a}) = ${fmt(Math.sqrt(s.b / s.a), 2)}.`, `New stock = 900 × ${fmt(Math.sqrt(s.b / s.a), 2)} = ${fmt(900 * Math.sqrt(s.b / s.a))}.`, `In each one: ${fmt(900 * Math.sqrt(s.b / s.a))} ÷ ${s.b} = ${fmt(900 * Math.sqrt(s.b / s.a) / s.b)}.`],
    m: ['Using the rule for all stock. It is about the safety stock.', 'Using it when all areas peak on the same day.'],
    z: [['16 stores share one central stock in place of 16. Safety stock falls to:', 'One quarter', 'One sixteenth', 'Half', '√(1 ÷ 16) = ¼.'], ['What usually gets worse after pooling?', 'The distance to customers', 'The safety stock', 'The forecast error', 'Deliveries start from farther away.']] },
  slotting: {
    w: ['Count how often each item is picked in a month.', 'Measure the walk to each slot and back.', 'Put the most-picked item in the nearest slot, the second in the next, and so on.', 'Average walk = Σ share × distance. Example: 60% at 10 m and 40% at 30 m = 18 m. The other way round = 22 m.', 'Check the ranking again every season.'],
    m: ['Sorting by weight or by name and forgetting how often an item is picked.', 'Putting all fast items in one narrow aisle. People then block each other.'],
    z: [['Which item gets the slot next to the door?', 'The one picked most often', 'The most expensive', 'The heaviest', 'It saves the walk most often.'], ['Shares 50%, 30%, 20% at 6, 10 and 20 m. The average walk is:', '10 m', '12 m', '6 m', '3 + 3 + 4 = 10.']] },
  mode: {
    w: s => { const M = [['Air', 10 + .025 * s.k, 1], ['Road', 1 + .0025 * s.k, 1 + s.k / 500], ['Rail', 1.5 + .001 * s.k, 4 + s.k / 600]], V = [8, 60, 300, 1500, 6000, 60000][s.g]; return [`Value of 1 kg: ${rs(V)}. Holding ${s.h}% a year = ${rs(V * s.h / 36500, 2)} a day.`].concat(M.map(([n, f, d]) => `${n}: freight ₹${fmt(f, 1)} + ${fmt(d, 1)} days × ₹${fmt(V * s.h / 36500, 2)} = ₹${fmt(f + d * V * s.h / 36500, 1)}.`)); },
    m: ['Choosing by freight alone.', 'Comparing the scheduled days and not the days it really takes, door to door.'],
    z: [['Which goods suit air freight?', 'A ₹5 lakh machine part that stops a plant', 'Cement', 'Rice', 'Each day of delay costs more than the freight.'], ['Goods worth ₹1,000 a kg, 36.5% holding a year. One day costs:', '₹1', '₹36.5', '₹0.1', '1,000 × 0.365 ÷ 365 = 1.']] },
  vehicle: {
    w: s => { const f = 90000 / s.k, d = s.d / 4, t = f + d + 6, e = t / (1 - s.e / 100); return [`Fixed cost: 90,000 ÷ ${fmt(s.k)} = ₹${fmt(f, 1)} a km.`, `Diesel: ${s.d} ÷ 4 = ₹${fmt(d, 1)}. Tyres and repairs: ₹6. Together ₹${fmt(t, 1)}.`, `${s.e}% of the kilometres are empty: ${fmt(t, 1)} ÷ ${fmt(1 - s.e / 100, 2)} = ₹${fmt(e, 1)} for each loaded km.`, `A hired truck costs ₹55, so owning is ${e < 55 ? 'cheaper' : 'dearer'} at this distance.`]; },
    m: ['Saying "our own truck is free, we already have it".', 'Counting only the loaded kilometres.'],
    z: [['Fixed cost ₹60,000 a month and 6,000 km. Fixed cost for a km:', '₹10', '₹1', '₹100', '60,000 ÷ 6,000 = 10.'], ['Half of the kilometres are empty. The cost of a loaded km:', 'Doubles', 'Rises by half', 'Stays', 'Divide by 0.5.']] },
  route: {
    w: ['Start at the depot. Go to the nearest stop that is left. Repeat. This is a first route.', 'Look for two lines that cross and swap their ends.', 'Move one stop to another place in the order, and keep the change if it is shorter.', 'With 7 stops you can also check all 5,040 orders. With 20 stops you cannot.'],
    m: ['Planning by distance and forgetting time windows and truck size.', 'Splitting the city by pin code. A border may cut a good route in two.'],
    z: [['How many orders exist for 5 stops?', '120', '25', '10', '5 × 4 × 3 × 2 × 1.'], ['Two trucks cross each other’s area. What helps first?', 'Give nearby stops to the same truck', 'Drive faster', 'Buy a third truck', 'Group first, then order the stops.']] },
  kraljic: {
    w: ['List what you buy and the yearly spend.', 'Score the effect on profit and the supply risk from 1 to 10.', 'Routine: make ordering simple. Leverage: let suppliers compete.', 'Bottleneck: secure the supply. Strategic: build a partnership.', 'Look again each year. A patent ends, or a new supplier appears.'],
    m: ['Bargaining hard on everything.', 'Staying in the bottleneck box for years. Change the design or approve a second source.'],
    z: [['Office paper belongs in:', 'Routine', 'Strategic', 'Bottleneck', 'Low effect and many suppliers.'], ['A single supplier makes the main chip of your product. The approach:', 'Partnership and joint planning', 'Yearly auction', 'Automatic ordering', 'High effect and high risk is strategic.']] },
  fit: {
    w: s => { const cu = s.m * 10, co = (100 - s.m) * 5, r = cu / (cu + co), k = (cu + co) * pdf(inv(r)), a = k * s.e / 100, b = k * s.e / 300 + s.x * 10; return [`Price ₹1,000. A missed sale loses ₹${cu}; a leftover loses ₹${co}.`, `Best cover = ${cu} ÷ ${cu + co} = ${fmt(r, 2)}.`, `Low-cost chain, forecast error ${s.e}%: mismatch ₹${fmt(a)} an item.`, `Fast chain, one-third of the error: ₹${fmt(k * s.e / 300)} + extra cost ₹${s.x * 10} = ₹${fmt(b)}.`, `The ${a > b ? 'fast' : 'low-cost'} chain is better by ₹${fmt(Math.abs(a - b))}.`]; },
    m: ['One chain for all products.', 'Buying speed for products that never surprise you.'],
    z: [['Which product needs a fast chain?', 'A new fashion shirt', 'Salt', 'Notebooks', 'Its demand is hard to predict.'], ['A better forecast makes the fast chain:', 'Less necessary', 'More necessary', 'Impossible', 'There is less surprise to react to.']] }
});

more('erp', {
  integration: {
    w: s => [`Separate systems: each pair needs a link. ${s.n} × ${s.n - 1} ÷ 2 = ${s.n * (s.n - 1) / 2}.`, `One shared system: ${s.n} links, one for each department.`, `Adding one department: +${s.n} links against +1.`, 'Each link is a program that somebody must write, test and repair.'],
    m: ['Buying an ERP and keeping all the old spreadsheets.', 'Changing the software to copy every old habit.'],
    z: [['10 separate systems. Links when each talks to each:', '45', '100', '20', '10 × 9 ÷ 2 = 45.'], ['A customer moves. In a good ERP you change the address:', 'Once', 'In each department', 'At the end of the year', 'All departments read the same record.']] },
  o2c: {
    w: s => { const q = s.q; return [`Order: ${q} bicycles at ₹20,000 = ${rs(20000 * q)}. No accounting entry yet.`, `Goods issue: stock −${rs(12000 * q)}, cost of goods sold +${rs(12000 * q)}.`, `Invoice: customer owes +${rs(20000 * q)}, revenue +${rs(20000 * q)}.`, `Payment: bank +${rs(20000 * q)}, customer owes −${rs(20000 * q)}.`, `Profit = ${rs(20000 * q)} − ${rs(12000 * q)} = ${rs(8000 * q)}.`]; },
    m: ['Thinking that an order is revenue.', 'Sending goods without checking the credit limit.'],
    z: [['When does the stock value fall?', 'At goods issue', 'At the order', 'At the payment', 'The goods leave the store.'], ['The customer pays the invoice. What changes in the profit?', 'Nothing', 'It rises', 'It falls', 'Money moves from "customer owes" to "bank".']] },
  p2p: {
    w: s => [`Ordered: 100 units at ₹500. Received: ${s.r}. Billed: ${s.q} at ₹${s.p}.`, `Quantity check: billed ${s.q} against ${Math.min(s.r, 100)} payable. ${s.q > Math.min(s.r, 100) ? 'Too many.' : 'Fine.'}`, `Price check: up to 500 × 1.02 = ₹510 passes. ₹${s.p} ${s.p > 510 ? 'is too high' : 'is fine'}.`, `The bill says ${rs(s.q * s.p)}. Payable: ${Math.min(s.r, 100)} × 500 = ${rs(Math.min(s.r, 100) * 500)}.`],
    m: ['One person who orders, receives and pays.', 'Blocking every small difference. People then find a way around the system.'],
    z: [['Which three papers are compared?', 'Order, goods receipt, invoice', 'Quote, order, payment', 'Invoice, payment, bank statement', 'What you wanted, what came, what you are asked to pay.'], ['100 ordered, 100 received, billed for 90. What do you do?', 'Pay for 90', 'Pay for 100', 'Block the bill', 'You pay no more than the bill asks.']] },
  atp: {
    w: s => { const rec = [40, 0, s.d ? 0 : s.r, 0, 60, 0, 50]; if (s.d) rec[2 + s.d] += s.r; const o = [0, 20, 0, 30, 0, 40, 0]; let b = 0; const bal = rec.map((r, i) => (b += r - o[i])), free = bal.map((_, i) => Math.max(0, Math.min(...bal.slice(i)))), w = free.findIndex(f => f >= s.q); return [`Stock 40. Coming in by week: ${rec.slice(1).join(', ')}. Going out: ${o.slice(1).join(', ')}.`, `Expected stock, today to week 6: ${bal.join(', ')}.`, `Free to promise is the lowest value from that week onwards: ${free.join(', ')}.`, w < 0 ? `No week has ${s.q} free, so you cannot promise it yet.` : `The first week with at least ${s.q} free: ${w ? 'week ' + w : 'today'}.`]; },
    m: ['Promising from the stock you see in the store.', 'Leaving old, dead orders in the system. They block stock.'],
    z: [['Stock 50, promised 45, next delivery in 3 weeks. Free today:', '5', '50', '95', '50 − 45 = 5.'], ['Expected stock is 30, 10, 60. How much can you promise today?', '10', '30', '60', 'Selling more would leave a gap next week.']] },
  variance: {
    w: s => { const a = (s.p - 100) * s.k * 100, b = (s.k - 2) * 1e4, c = (s.h - 1) * 2e4, x = v => (v < 0 ? '−' : '+') + rs(Math.abs(v)); return ['Plan for 100 units: 100 × (2 kg × ₹100 + 1 h × ₹200) = ₹40,000.', `Steel price: (${s.p} − 100) × ${s1(s.k)} kg × 100 units = ${x(a)}.`, `Steel use: (${s1(s.k)} − 2) × ₹100 × 100 = ${x(b)}.`, `Labour: (${s1(s.h)} − 1) × ₹200 × 100 = ${x(c)}.`, `Sum: ${x(a + b + c)}. Actual = ${rs(40000 + a + b + c)}.`]; },
    m: ['Praising the buyer for a low price while the scrap rises.', 'Comparing with a plan for another quantity. First adjust the plan to the real output.'],
    z: [['Plan ₹50 a kg, paid ₹55, used 200 kg. The price difference:', '₹1,000 more', '₹1,000 less', '₹10,000 more', '5 × 200.'], ['Workers needed fewer hours than planned. This difference is:', 'Good for cost', 'Bad for cost', 'A price difference', 'Less was used than allowed.']] },
  masterdata: {
    w: s => { const q = Math.pow(1 - s.e / 100, s.n); return [`One field is right with ${fmt(100 - s.e, 2)}%.`, `All ${s.n} fields are right: ${fmt(1 - s.e / 100, 4)}^${s.n} = ${pct(q, 1)}.`, `In 1,000 orders, ${fmt(1000 * (1 - q))} need a repair.`, `For 95% clean orders, each field may be wrong in at most ${fmt((1 - Math.pow(.95, 1 / s.n)) * 100, 2)}%.`]; },
    m: ['Cleaning the data once. Without an owner it gets dirty again.', 'Two records for one supplier. Discounts and payments split without notice.'],
    z: [['Two fields, each 90% right. Both right:', '81%', '90%', '80%', '0.9 × 0.9.'], ['Which one is master data?', 'A customer’s address', 'Today’s order', 'Yesterday’s payment', 'It is used again and again and changes rarely.']] },
  golive: {
    w: s => { const p = (1 - s.r / 100) * .6, l = 2 * s.n, c = [['All at once', 3 + .2 * s.n, p * l], ['Site by site', 2.7 + .5 * s.n, p * l / s.n * (1 + .5 * (s.n - 1) / s.n)], ['Old and new together', 3 + .7 * s.n, p * l * .15]]; return [`Chance of serious trouble at ${s.r}% ready: 0.6 × ${fmt(1 - s.r / 100, 2)} = ${pct(p)}.`, `If it hits all ${s.n} sites, the loss is ₹${l} crore (example).`].concat(c.map(([n, a, b]) => `${n}: ₹${fmt(a, 1)} crore to run + ₹${fmt(b, 2)} crore expected loss = ₹${fmt(a + b, 2)} crore.`)); },
    m: ['Going live at the end of the financial year.', 'No way back. Decide before the weekend at which point you return to the old system.'],
    z: [['Going site by site mainly reduces:', 'The size of the damage', 'The total time', 'The number of sites', 'A mistake hits one site, not all.'], ['Which test is closest to real life?', 'A full day’s work with real data', 'A demo by the vendor', 'Reading the manual', 'It shows what people will meet on Monday.']] },
  cash: {
    w: s => { const c = s.i + s.r - s.p; return [`Cash cycle = ${s.i} + ${s.r} − ${s.p} = ${c} days.`, `One day of sales costs ₹1 lakh, so ₹${c} lakh is tied up.`, `Collect 5 days sooner: ₹5 lakh free.`, `At 10% interest, this costs ₹${fmt(c / 10, 1)} lakh a year.`]; },
    m: ['Paying small suppliers late to improve the number. They may fail, and in India the law limits the delay.', 'Watching profit only. A firm can be profitable and unable to pay salaries.'],
    z: [['Stock 40 days, customers 30 days, suppliers 50 days. The cycle:', '20 days', '120 days', '60 days', '40 + 30 − 50.'], ['A shop sells for cash and pays suppliers after 30 days, with 10 days of stock. Its cycle is:', '−20 days', '40 days', '20 days', '10 + 0 − 30. The suppliers finance the shop.']] }
});

more('sustain', {
  freight: {
    w: s => { const a = s.w * s.k * 100 / 1e6, b = s.w * s.k * ((1 - s.r / 100) * 100 + s.r / 100 * 25) / 1e6; return [`${fmt(s.w)} t × ${fmt(s.k)} km = ${fmt(s.w * s.k)} tonne-km.`, `All by road: × 100 g = ${fmt(a, 1)} t of CO₂e.`, `With ${s.r}% on rail: ${fmt(b, 1)} t.`, `Saved: ${fmt(a - b, 1)} t, or ${pct(a ? (a - b) / a : 0)}.`]; },
    m: ['Counting only the main leg. The truck to the station and the last mile count too.', 'Using one factor for all trucks. A full, new truck can be half of an old, empty one.'],
    z: [['10 t over 500 km by road at 100 g. Carbon:', '0.5 t', '5 t', '50 kg', '5,000 tonne-km × 100 g = 500 kg.'], ['Which change saves the most for a long haul?', 'Road to rail', 'New tyres', 'Better parking', 'Rail needs about a quarter of the carbon.']] },
  postharvest: {
    w: s => { const L0 = [s.a, s.b, s.c, s.e].map(v => v === undefined ? s.d : v); let q = 1000; const o = ['Start with 1,000 kg.']; ['farm', 'transport', 'wholesaler', 'shop'].forEach((n, i) => { const x = q * L0[i] / 100; o.push(`After the ${n}: ${fmt(q)} − ${L0[i]}% = ${fmt(q - x)} kg. Lost: ${fmt(x)} kg.`); q -= x; }); return o; },
    m: ['Adding the percentages.', 'Buying cold trucks when the first two hours in the sun do most of the damage.'],
    z: [['Losses of 10% and 20%, one after the other. What is left?', '72%', '70%', '80%', '0.9 × 0.8.'], ['Why does a loss in the shop cost more?', 'More work is already inside the product', 'Shops are larger', 'The weight is higher', 'Picking, packing and transport are already paid.']] },
  circular: {
    w: s => { const l = s.c * s.y / 1e4; return [`Of 100 kg sold, ${s.c} kg come back.`, `${s.y}% of that is usable: ${fmt(100 * l, 1)} kg.`, `New material needed: 100 − ${fmt(100 * l, 1)} = ${fmt(100 - 100 * l, 1)} kg.`, `Uses of each kg = 1 ÷ (1 − ${fmt(l, 2)}) = ${fmt(1 / (1 - l), 1)}.`]; },
    m: ['Printing "recyclable" on the pack. What counts is what is really recycled.', 'Glueing different materials together. Nobody can separate them later.'],
    z: [['80% comes back and half of it is usable. New material for 100 kg:', '60 kg', '20 kg', '50 kg', '100 − 40.'], ['Which loop keeps the most value?', 'Repair', 'Recycling', 'Burning', 'The product stays a product.']] },
  reuse: {
    w: s => { const n = 1 / (1 - s.r / 100), t = s.m * (1 - s.r / 100) + s.w / 100; return ['One single-use bottle counts as 1.', `Making a reusable one counts as ${s1(s.m)}. Washing and return: ${fmt(s.w / 100, 2)} each trip.`, `${s.r}% come back, so a bottle lives 1 ÷ ${fmt(1 - s.r / 100, 2)} = ${fmt(n, 1)} trips.`, `Impact of one use = ${s1(s.m)} ÷ ${fmt(n, 1)} + ${fmt(s.w / 100, 2)} = ${fmt(t, 2)}. ${t < 1 ? 'Better' : 'Worse'} than 1.`]; },
    m: ['Comparing one use of each. A reusable must be judged over its life.', 'Collecting ten cotton bags at home. Each one starts with its own debt.'],
    z: [['90% come back. Trips for each bottle:', '10', '9', '90', '1 ÷ 0.1.'], ['What helps most to bring bottles back?', 'A deposit', 'A heavier bottle', 'A new logo', 'People return what is worth money.']] },
  supplier: {
    w: s => { const t = (s.a + s.b + s.c) || 1; return [['Alpha', 9, 3, 5], ['Beta', 7, 6, 7], ['Gamma', 4, 9, 8]].map(([n, x, y, z]) => `${n}: (${s.a}×${x} + ${s.b}×${y} + ${s.c}×${z}) ÷ ${t} = ${fmt((s.a * x + s.b * y + s.c * z) / t, 2)}.`).concat(['Then change one weight by a point. If the winner changes, the choice is weak.']); },
    m: ['Setting the weights after the bids are open.', 'Letting a low price make up for child labour. Set a minimum first, then score.'],
    z: [['Weights 5 and 5, ratings 8 and 4. The score is:', '6', '12', '4', '(40 + 20) ÷ 10.'], ['A supplier refuses a labour audit. What do you do?', 'Leave it out before scoring', 'Give it a low weight', 'Ignore it', 'Some points are conditions, not trade-offs.']] },
  scopes: {
    w: ['List all sources in tonnes: gas 20, own van 10, electricity 30, flour and butter 110, hired delivery 15, packaging 12, travel 3.', 'Scope 1: 20 + 10 = 30.', 'Scope 2: 30.', 'Scope 3: 110 + 15 + 12 + 3 = 140.', 'Total 200. Scope 3 is 70%.'],
    m: ['Reporting scope 1 and 2 as "our footprint".', 'Waiting for perfect supplier data. Start with estimates and improve the largest ones.'],
    z: [['An office rents a floor and buys electricity. This electricity is:', 'Scope 2', 'Scope 1', 'Scope 3', 'Bought energy used by you.'], ['Diesel burned in your own generator is:', 'Scope 1', 'Scope 2', 'Scope 3', 'You burn the fuel yourself.']] },
  abatement: {
    w: s => { let l = s.t, c = 0; const o = []; [['LED lights', -4000, 40], ['Boiler tuning', -2500, 60], ['Return loads', -1500, 50], ['Solar roof', -800, 120], ['Electric vans', 2500, 80], ['Biomass boiler', 4000, 100]].forEach(([n, p, q]) => { const x = Math.min(q, l); if (x > 0) { l -= x; c += x * p; o.push(`${n}: ${x} t × ${p < 0 ? '−₹' + fmt(-p) : '₹' + fmt(p)} = ${c < 0 ? 'running total −₹' + fmt(-c) : 'running total ₹' + fmt(c)}.`); } }); return o.concat([`Plan of ${s.t} t: ${c < 0 ? 'saves ₹' + fmt(-c / 1e5, 1) : 'costs ₹' + fmt(c / 1e5, 1)} lakh.`]); },
    m: ['Starting with the most visible project, such as solar panels at the gate.', 'Adding projects that overlap. After LED lights, solar has less to replace.'],
    z: [['A project costs −₹1,000 for each tonne. This means:', 'It saves money', 'It adds carbon', 'It is a mistake', 'Lower bills pay for it and more.'], ['Two projects: 50 t at −₹2,000 and 50 t at +₹2,000. Together:', 'They cost nothing', '₹2 lakh', '₹1 lakh saved', 'The savings of one pay for the other.']] },
  fill: {
    w: s => { const f = s.f / 100, a = .65 + .35 * f, e = s.e / 100 * .65; return [`Going: 0.65 + 0.35 × ${fmt(f, 2)} = ${fmt(a, 3)} kg a km.`, `Empty return on ${s.e}% of trips: ${fmt(s.e / 100, 2)} × 0.65 = ${fmt(e, 3)} kg.`, `Goods moved: 20 t × ${fmt(f, 2)} = ${s1(20 * f)} t.`, `(${fmt(a, 3)} + ${fmt(e, 3)}) ÷ ${s1(20 * f)} = ${fmt((a + e) / (20 * f) * 1000, 1)} g for each tonne-km.`]; },
    m: ['Measuring "trucks sent" and not "tonnes moved".', 'Promising next-day delivery to all. Then no truck is full.'],
    z: [['A truck goes full and returns empty. Its average fill is:', '50%', '100%', '75%', 'Half of the kilometres carry nothing.'], ['Why does a half-full truck use nearly as much diesel?', 'It mostly moves its own weight and air', 'The driver goes faster', 'The road is longer', 'The load is only part of the work.']] }
});
})(typeof Learn !== 'undefined' ? Learn : window.Learn);
