(function (L) {
'use strict';
const { more, fmt, rs, pct, cdf } = L;
const s1 = (v, d = 1) => fmt(v, v % 1 ? d : 0);

more('ai', {
  fit: {
    w: ['Keep 14 of 25 points aside. The model never sees them.', 'Fit a straight line: error 14.2 on known data and 14.8 on new data. Both are high, so the model is too simple.', 'Add bends one at a time and write both errors down.', 'At degree 3 the error on new data is lowest. From there it climbs, while the error on known data still falls.', 'Choose degree 3.'],
    m: ['Reporting the error on the data used for learning.', 'Looking at the test data again and again while you tune. It slowly becomes training data.'],
    z: [['Known data 99% right, new data 62% right. The model:', 'Has memorised', 'Is too simple', 'Is very good', 'The gap between the two shows it.'], ['Known data 60%, new data 59%. What could help?', 'A more flexible model or better inputs', 'A simpler model', 'Less data', 'It fails on both, so it is too simple.']] },
  knn: {
    w: s => [`New customer: ${s1(s.x)} visits and ${s1(s.y)} minutes a visit.`, `Distance to a customer at (4, 7) = √((${s1(s.x)} − 4)² + (${s1(s.y)} − 7)²) = ${fmt(Math.hypot(s.x - 4, s.y - 7), 2)}.`, 'Do this for all 50 known customers and sort.', `Take the nearest ${s.k} and let them vote.`],
    m: ['Mixing rupees and years without bringing them to one scale.', 'An even k with two groups. The vote can end in a tie.'],
    z: [['The 5 nearest are: yes, yes, no, yes, no. The guess is:', 'Yes', 'No', 'A tie', '3 against 2.'], ['k equals the size of the whole data set. The model always says:', 'The larger group', 'The smaller group', 'Yes', 'Everybody votes each time.']] },
  tree: {
    w: ['A box holds 6 who renew and 4 who leave. p = 0.6. Gini = 2 × 0.6 × 0.4 = 0.48.', 'Cut at 5 visits. Left: 1 of 5 renew → 2 × 0.2 × 0.8 = 0.32. Right: 5 of 5 → 0.', 'Average after the cut: half of 0.32 + half of 0 = 0.16.', 'The mix fell from 0.48 to 0.16. Try all cuts and keep the best one.'],
    m: ['Growing the tree until every box is pure.', 'Trusting one tree too much. A few new customers can change its first question.'],
    z: [['A box has 50% yes and 50% no. Its Gini is:', '0.5', '0', '1', '2 × 0.5 × 0.5.'], ['Why do banks like small trees?', 'They can explain a refusal', 'They are always the most accurate', 'They need no data', 'Each answer follows a short list of questions.']] },
  bagging: {
    w: ['Three voters, each right 70% of the time and independent.', 'All three right: 0.7³ = 0.343.', 'Exactly two right: 3 × 0.7² × 0.3 = 0.441.', 'The majority is right: 0.343 + 0.441 = 78.4%.', 'With copying, the gain shrinks. If all copy one, it stays at 70%.'],
    m: ['Adding 50 copies of the same model.', 'Voting with models that are worse than a coin toss. The crowd then gets worse.'],
    z: [['When does a vote help most?', 'When the voters make different mistakes', 'When they agree on everything', 'When there are only two', 'Then the mistakes cancel.'], ['Five friends read the same wrong article. Their majority is:', 'Wrong too', 'Right', 'Better than one expert', 'They copy one source.']] },
  boosting: {
    w: ['Start with the average, for example 50. Actual values: 40, 50 and 66.', 'Errors: −10, 0 and +16.', 'A small tree predicts these errors, for example −10 for the left group and +8 for the right.', 'With rate 0.5: new predictions 45, 54 and 54.', 'New errors: −5, −4 and +12. The next tree works on these.'],
    m: ['Running it for thousands of rounds without watching new data. It starts to learn noise.', 'A high rate because it is faster.'],
    z: [['Bagging and boosting differ in this:', 'Boosting trains models one after another', 'Boosting uses only one model', 'Bagging cannot vote', 'Each new model works on what is still wrong.'], ['Prediction 100, actual 120, tree says +20, rate 0.1. New prediction:', '102', '120', '110', '100 + 0.1 × 20.']] },
  tuning: {
    w: ['Two settings, 9 tries.', 'Grid: 3 values of each, so the important setting is tested at only 3 values.', 'Random: 9 different values of the important setting.', 'Suppose the good zone covers 20% of the range. Chance that 9 random tries all miss it: 0.8⁹ = 13%.', 'So 87% of such searches find it.'],
    m: ['Tuning ten settings when two matter.', 'Choosing the best setting on the test data. Keep a separate part for tuning.'],
    z: [['4 settings with 5 values each. Tries in a full grid:', '625', '20', '9', '5⁴ = 625.'], ['The good zone is 10% of the range. 20 random tries find it with a chance of:', 'About 88%', '20%', '10%', '1 − 0.9²⁰ = 0.88.']] },
  threshold: {
    w: s => { const tp = 300 * (1 - cdf((s.t - 62) / 14)), fp = 700 * (1 - cdf((s.t - 40) / 13)); return ['1,000 people: 300 would buy and 700 would not.', `Score above ${s.t}: ${fmt(tp)} buyers and ${fmt(fp)} others.`, `Buyers found (recall) = ${fmt(tp)} ÷ 300 = ${pct(tp / 300)}.`, `Calls that succeed (precision) = ${fmt(tp)} ÷ ${fmt(tp + fp)} = ${pct(tp / (tp + fp || 1))}.`, `Cost = ${fmt(300 - tp)} missed × ${rs(s.a)} + ${fmt(fp)} wasted × ${rs(s.b)} = ${rs((300 - tp) * s.a + fp * s.b)}.`]; },
    m: ['Leaving the cut-off at 50 because it is in the middle.', 'Reporting recall alone. Calling everybody gives 100% recall.'],
    z: [['A test finds 45 of 50 sick people and also flags 55 healthy ones. Precision:', '45%', '90%', '55%', '45 ÷ 100.'], ['A missed fraud costs 100 times a false alarm. The cut-off should be:', 'Low', 'High', 'In the middle', 'Catch more, and accept more alarms.']] },
  wordvec: {
    w: ['Give each word a place: king (7.4, 7.6), man (2.0, 7.6), woman (2.0, 9.2).', 'king − man = (5.4, 0).', 'Add woman: (5.4 + 2.0, 0 + 9.2) = (7.4, 9.2).', 'The nearest word to this place is queen.'],
    m: ['Believing the numbers are free of bias. They learn the habits of the text, also the unfair ones.', 'Using one place for "bank" of a river and "bank" with money. Modern models look at the sentence.'],
    z: [['Which two words will lie close together?', 'doctor and nurse', 'doctor and banana', 'doctor and seven', 'They appear in similar sentences.'], ['Paris − France + India gives something near:', 'Delhi', 'Mango', 'London', 'The same step from country to capital.']] },
  temperature: {
    w: s => { const v = [3.2, 2.2, 1.7, 1, .6, -1.6], e = v.map(x => Math.exp(x / s.t)), t = e.reduce((a, b) => a + b, 0); return ['Scores: late 3.2, fast 2.2, smoothly 1.7, again 1.0, empty 0.6, purple −1.6.', `Divide by the temperature ${s1(s.t, 2)} and take e^x: late ${fmt(e[0], 1)}, fast ${fmt(e[1], 1)}, purple ${fmt(e[5], 2)}.`, `Sum of all six = ${fmt(t, 1)}.`, `Chance of "late" = ${fmt(e[0], 1)} ÷ ${fmt(t, 1)} = ${pct(e[0] / t)}. "purple": ${pct(e[5] / t, 1)}.`]; },
    m: ['Setting the temperature to zero and expecting true answers. You get the same answer each time, right or wrong.', 'Raising it for facts and calculations.'],
    z: [['You extract dates from contracts. The temperature should be:', 'Low', 'High', 'It does not matter', 'You want the same, most likely answer.'], ['Very high temperature makes the choice:', 'Nearly random', 'Always the same', 'Always true', 'All words get similar chances.']] },
  prompt: {
    w: ['Weak: "Write about our sale."', 'Context: "We run a bookshop near a college. Exams end on Friday."', 'Task: "Write one message that brings students in this weekend."', 'Format: "Under 40 words, friendly, with the date and the discount."', 'Example: paste one message that worked last year.'],
    m: ['Asking for five things in one message.', 'Accepting the first answer. Say what is wrong and ask again.'],
    z: [['Which line is the output format?', '"A table with three columns"', '"We are a small hospital"', '"Find the late suppliers"', 'It says how the answer should look.'], ['The answer is too general. What was most likely missing?', 'Context', 'Politeness', 'Capital letters', 'The model did not know your situation.']] }
});

more('apps', {
  agent: {
    w: s => { const q = s.p / 100, e = 1 - (1 - q) * (1 - .8 * q); return [`Each step is right with ${s.p}%. ${s.n} steps: ${fmt(q, 2)}^${s.n} = ${pct(q ** s.n)}.`, `Now check after each step. The check finds 80% of the mistakes, and the step is done again.`, `Wrong after that: ${fmt(1 - q, 2)} × (1 − 0.8 × ${fmt(q, 2)}) = ${fmt(1 - e, 3)}.`, `Whole job with checks: ${fmt(e, 3)}^${s.n} = ${pct(e ** s.n)}.`]; },
    m: ['Checking only at the end of a long job.', 'Letting the same model judge its own work with no outside test.'],
    z: [['10 steps at 90% each. The whole job succeeds:', 'About 35%', '90%', 'About 10%', '0.9¹⁰ = 0.35.'], ['Which check is the strongest?', 'Run the code and compare with a known answer', 'Ask the agent if it is sure', 'Read the first line', 'It tests against reality.']] },
  build: {
    w: ['Problem in one sentence: "New students lose 20 minutes finding rooms in week 1."', 'User: one first-year student, on a phone, in a hurry.', 'Data: 60 rooms with block, floor and a photo.', 'First version: one search box and one result. Nothing else.', 'Test with 5 students and 10 rooms. Fix what stops them, then share.'],
    m: ['Starting with a login page and a logo.', 'Adding every wish before one user is happy.'],
    z: [['What belongs in the first version?', 'The one thing that solves the problem', 'All planned features', 'The payment system', 'Learn from use before you build more.'], ['You do not know the right answer for a test case. Then the test:', 'Cannot tell you if the app is right', 'Is a good test', 'Is faster', 'A test needs an expected result.']] },
  context: {
    w: s => [`Instructions ${s.i} + documents ${s.d} + chat ${s.h} = ${s.i + s.d + s.h} pages.`, `At about 650 tokens a page this is ${fmt((s.i + s.d + s.h) * 650)} tokens.`, 'Compare this with the space of your model.', 'If it does not fit, something is dropped, and you may not be told what.', 'Attach only the pages you need, and start a new chat for a new task.'],
    m: ['Attaching the whole folder "to be safe".', 'One chat for all topics over many weeks.'],
    z: [['A chat becomes slow and forgets early rules. What do you do?', 'Start a new chat with a short summary', 'Write in capital letters', 'Repeat the question', 'The space is full of old text.'], ['Lasting facts about your work belong in:', 'A file you attach or saved instructions', 'The middle of a long chat', 'Your memory', 'The model does not remember by itself.']] },
  runcost: {
    w: s => { const q = s.u * s.r * 30, k = q * s.w / 1000; return [`Requests a month: ${fmt(s.u)} × ${s.r} × 30 = ${fmt(q)}.`, `Words: ${fmt(q)} × ${fmt(s.w)} ÷ 1,000 = ${fmt(k)} thousand.`, `Cost: ${fmt(k)} × ₹${s1(s.p, 2)} = ${rs(k * s.p)} a month.`, `For each user: ${rs(k * s.p / s.u, 1)}.`]; },
    m: ['Testing alone and forgetting that 1,000 users ask 5 times a day.', 'Sending the full manual with each question.'],
    z: [['200 users, 10 requests a day, ₹0.50 each. In 30 days:', '₹30,000', '₹1,000', '₹3,000', '200 × 10 × 30 × 0.5.'], ['Half of the questions repeat. What saves the most?', 'Store the answers', 'A longer prompt', 'A larger model', 'Stored answers cost almost nothing.']] }
});

more('story', {
  axis: {
    w: s => [`A is 92 and B is 96. The real difference is 96 ÷ 92 − 1 = 4.3%.`, `The axis starts at ${s.a}. Bars show 92 − ${s.a} = ${92 - s.a} and 96 − ${s.a} = ${96 - s.a}.`, `B looks ${96 - s.a} ÷ ${92 - s.a} − 1 = ${pct((96 - s.a) / (92 - s.a) - 1)} taller.`, 'For bars, start at zero. For lines, a cut axis is allowed if you say so.'],
    m: ['Saying "the axis is labelled, so it is fair". Few people read the axis.', 'Starting a line chart at zero always. A body temperature chart from 0 °C hides the fever.'],
    z: [['Bars show 50 and 60 on an axis from 40. The second looks:', 'Twice as tall', '20% taller', '10% taller', '20 against 10.'], ['Which chart must start at zero?', 'A bar chart', 'A line chart of prices', 'A scatter plot', 'Length carries the message.']] },
  chart: {
    w: ['Write the question in words: "Which region sells most?"', 'Find the verb: compare, change, relate, vary, or make up a total.', 'Compare → bars, sorted. Change → line. Relate → dots. Vary → histogram or box plot.', 'Draw it, show it to a friend for five seconds, and ask what they saw.'],
    m: ['Choosing the chart because it looks modern.', 'A line between categories such as shops. There is nothing between shop A and shop B.'],
    z: [['Exam marks of 200 students. How are they spread?', 'Histogram', 'Pie chart', 'Line chart', 'It counts how many fall into each range.'], ['When is a pie chart acceptable?', 'Two or three parts of one whole', 'Twelve products', 'Change over ten years', 'With few slices the shares are easy to see.']] },
  average: {
    w: s => { const a = [25, 28, 30, 30, 32, 35, 38, 42, s.b].sort((x, y) => x - y), t = a.reduce((x, y) => x + y, 0); return [`Nine salaries, ₹ thousand: ${a.join(', ')}.`, `Mean = ${t} ÷ 9 = ${fmt(t / 9, 1)}.`, `Median = the fifth in the line = ${a[4]}.`, `${a.filter(x => x < t / 9).length} of 9 earn less than the mean.`]; },
    m: ['Using the mean for salaries, house prices or waiting times without a look at the shape.', 'Averaging averages of groups with different sizes.'],
    z: [['Values 2, 3, 4, 5 and 86. Median and mean:', '4 and 20', '20 and 4', '4 and 4', 'Middle value 4; sum 100 ÷ 5 = 20.'], ['The mean is far above the median. What does it tell you?', 'A few very large values', 'A mistake in the data', 'Most values are large', 'They pull the mean up.']] },
  cause: {
    w: ['Claim: umbrella sales cause slow traffic. Correlation 0.88.', 'Ask what else changes on those days. Rain.', 'Split the days by rain: dry, light, heavy.', 'Within each group, look again. The link is nearly gone.', 'So rain drives both.'],
    m: ['Writing "leads to" when you only measured "goes with".', 'Adding every variable you have. Some of them create false links.'],
    z: [['Children with larger feet read better. The hidden cause is:', 'Age', 'Shoe price', 'School', 'Older children have larger feet and read better.'], ['What is the strongest proof of a cause?', 'A random trial', 'A high correlation', 'A large sample', 'Chance decides who gets the change, so the groups are alike.']] },
  declutter: {
    w: ['Count the things on the chart: borders, grid, legend, 3D, colours, decimals.', 'Remove each one and ask: is anything lost? If not, leave it out.', 'Put labels on the lines and delete the legend.', 'Colour one thing. Make the rest grey.', 'Write the finding as the title.'],
    m: ['Removing the units or the source. This is information, not clutter.', 'Decorating an empty slide because it looks bare.'],
    z: [['Which one can go first?', 'The heavy grid lines', 'The unit on the axis', 'The source', 'The data can be read without them.'], ['Which title is a headline?', '"Waiting time has doubled since June"', '"Waiting time, 2026"', '"Chart 4"', 'It says what happened.']] },
  arc: {
    w: ['Setting: "We promised answers within 10 minutes."', 'Trouble: "Since June customers wait 27 minutes."', 'Finding: "Two trained people moved to sales."', 'Action: "Move them back on Monday. Cost: nothing. Gain: 15 minutes."', 'Practise it in one minute, without slides.'],
    m: ['Telling all the steps of your analysis.', 'Ending with "any questions?" and no request.'],
    z: [['What makes a listener care?', 'What is at stake for them', 'The size of the data set', 'The software you used', 'People listen when it concerns them.'], ['Where do doubtful details belong?', 'In the backup pages', 'On the first slide', 'Nowhere', 'Have them ready if somebody asks.']] }
});

more('techcon', {
  amdahl: {
    w: s => { const n = 2 ** s.n, p = s.p / 100, a = 1 / (1 - p + p / n); return [`A job takes 100 minutes. ${100 - s.p} minutes cannot be split.`, `The other ${s.p} minutes on ${n} processors: ${s.p} ÷ ${n} = ${fmt(s.p / n, 2)}.`, `Total = ${fmt(100 - s.p + s.p / n, 2)} minutes. Speed-up = 100 ÷ ${fmt(100 - s.p + s.p / n, 2)} = ${fmt(a, 1)}.`, s.p < 100 ? `Even with endless processors: 100 ÷ ${100 - s.p} = ${fmt(100 / (100 - s.p), 1)}.` : 'Everything can be split here, so there is no ceiling.']; },
    m: ['Buying more processors before you measure the part that cannot be split.', 'Forgetting the time for sending data between processors.'],
    z: [['Half of a job can be split. The highest speed-up is:', '2 times', '10 times', '50 times', '1 ÷ (1 − 0.5).'], ['Ten people write a report. The final editing takes one person 5 hours. The report needs at least:', '5 hours', '30 minutes', 'No time', 'That part cannot be split.']] },
  chips: {
    w: ['Describe the work: many different small decisions, or one sum repeated a million times?', 'Different decisions → CPU. The same sum on much data → GPU.', 'AI in a data centre → GPU or TPU. AI on a phone, on battery → NPU.', 'Check that your software supports the chip.', 'Compare cost for each finished job, not the price of the chip.'],
    m: ['Buying a GPU because the project has "AI" in its name.', 'Comparing chips by one speed number. Memory often decides.'],
    z: [['Billing for a small shop needs:', 'A normal CPU', 'A GPU cluster', 'A TPU', 'Few, simple steps.'], ['Face unlock on a phone uses:', 'An NPU', 'A data centre', 'A printer chip', 'Small AI sums with little battery.']] },
  cloud: {
    w: s => { const c = s.h * 30 * s.r, o = s.o * 1000; return [`Cloud: ${s1(s.h)} hours × 30 days × ₹${s.r} = ${rs(c)} a month.`, `Own server: ${rs(o)} a month, used or not.`, `Equal at ${fmt(o)} ÷ (30 × ${s.r}) = ${fmt(o / 30 / s.r, 1)} hours a day.`, `You use ${s1(s.h)} hours, so ${c < o ? 'renting' : 'owning'} is cheaper by ${rs(Math.abs(c - o))}.`]; },
    m: ['Comparing the cloud bill with the price of the machine only. Add power, space, repairs and people.', 'Leaving test machines on over the weekend.'],
    z: [['Own server ₹60,000 a month, cloud ₹100 an hour. Equal at:', '20 hours a day', '6 hours a day', '10 hours a day', '60,000 ÷ 3,000 = 20.'], ['Work that runs only in the last three days of the month suits:', 'The cloud', 'An own server', 'Neither', 'You pay only for these days.']] },
  adoption: {
    w: s => { const p = s.p / 100, q = s.q / 100, F = (1 - Math.exp(-(p + q) * s.t)) / (1 + q / p * Math.exp(-(p + q) * s.t)); return [`At the start, nobody uses it. New users come only from own interest: ${s1(s.p)}% of all.`, `After ${s1(s.t)} years, ${pct(F, 1)} use it.`, `New share a year now = (${fmt(p, 3)} + ${fmt(q, 2)} × ${fmt(F, 2)}) × ${fmt(1 - F, 2)} = ${pct((p + q * F) * (1 - F), 1)}.`, q > p ? `Fastest year = ln(${fmt(q / p, 1)}) ÷ ${fmt(p + q, 3)} = ${fmt(Math.log(q / p) / (p + q), 1)}.` : 'Own interest is stronger than influence, so the fastest year is the start.']; },
    m: ['Drawing a straight line through the first two years.', 'Buying stock for the peak as if it would last.'],
    z: [['Slow start, fast middle, flat end. This curve is called:', 'An S-curve', 'A straight line', 'A cycle', 'It looks like a stretched S.'], ['Which lever raises "influence"?', 'Referral rewards', 'A lower price for everybody', 'More stock', 'Users bring other users.']] },
  payback: {
    w: s => { const m = s.b * s.a / 100; return [`Real benefit = ₹${s1(s.b)} lakh × ${s.a}% = ₹${fmt(m, 2)} lakh a month.`, `Money back = ${s.d} + ${s.i} ÷ ${fmt(m, 2)} = ${fmt(s.d + s.i / m, 1)} months.`, `After 48 months: ${48 - s.d} × ${fmt(m, 2)} − ${s.i} = ₹${fmt((48 - s.d) * m - s.i, 1)} lakh.`, 'Test the use rate first. It is the least certain number.']; },
    m: ['Promising the benefit from day one.', 'Choosing by payback only. It ignores all that comes later.'],
    z: [['₹40 lakh invested, ₹4 lakh a month, start after 2 months. Money back in:', '12 months', '10 months', '8 months', '2 + 10.'], ['Only half of the staff uses the tool. The time to earn the investment back:', 'Doubles', 'Halves', 'Stays', 'Half the benefit each month.']] }
});

more('ups', {
  profit: {
    w: s => { const r = s.p * s.u * 1000, v = s.v * s.u * 1000, f = s.f * 1e5; return [`Revenue: ₹${s.p} × ${fmt(s.u * 1000)} = ${rs(r)}. Last year ₹10,00,000.`, `Cost of the units: ₹${s.v} × ${fmt(s.u * 1000)} = ${rs(v)}. Last year ₹6,00,000.`, `Fixed cost: ${rs(f)}. Last year ₹2,50,000.`, `Profit = ${rs(r)} − ${rs(v)} − ${rs(f)} = ${rs(r - v - f)}. Last year ₹1,50,000.`]; },
    m: ['Jumping to the cause you know best.', 'Looking at totals only. The price, the mix and the volume can cancel each other.'],
    z: [['Price falls by 5% and all else stays the same. Profit:', 'Falls by more than 5%', 'Falls by 5%', 'Stays', 'The full price cut comes off the smaller profit.'], ['Revenue is steady and profit fell. Look next at:', 'Costs', 'The number of customers', 'The price', 'Profit = revenue − costs.']] },
  whys: {
    w: ['Report is late. Why? The data come late.', 'Why? The branch sends them after its meeting.', 'Why? The form needs a signature that is given only there.', 'Why? An old rule asks for it.', 'Test backwards: "The old rule asks for a signature, therefore … therefore the report is late." It holds.'],
    m: ['Stopping at a person.', 'One chain for a problem with several causes.'],
    z: [['A machine stops because a fuse blew. The best next question:', 'Why did the fuse blow?', 'Who was on duty?', 'Where are new fuses?', 'It leads to the cause.'], ['How do you know when to stop?', 'You reached something you can change for good', 'You have asked five times', 'Everybody is tired', 'Five is a habit, not a rule.']] },
  first: {
    w: ['Table price: wood 1,400 + steel 900 + labour 700 + transport 1,000 + showroom 1,800 + margin 2,200 = ₹8,000.', 'Which parts must exist? Material and some work.', 'Flat pack: labour 500 and transport 500.', 'Online sale: showroom 400. Smaller margin: 1,100.', 'New price: 1,400 + 900 + 500 + 500 + 400 + 1,100 = ₹4,800.'],
    m: ['Calling a habit a fact because "everybody does it".', 'Using this slow method for small daily choices.'],
    z: [['Which one is a fact?', 'Water boils at a lower temperature on a mountain', 'Meetings take an hour', 'Shops need a counter', 'Nature decides it, not habit.'], ['First-principles thinking begins with:', 'Listing what you assume', 'Copying the market leader', 'A budget', 'Then you test each assumption.']] },
  scamper: {
    w: ['Object: a lunch box.', 'Substitute: steel in place of plastic. Combine: a spoon in the lid.', 'Adapt: vacuum walls. Modify: flat, for a laptop bag.', 'Other use: medicine box. Eliminate: the separate bag. Reverse: the box is returned and washed by the shop.', 'Mark the two best ideas and test them.'],
    m: ['Judging ideas while you collect them.', 'Skipping a letter because nothing comes in ten seconds.'],
    z: [['A shop lets customers scan and pay by themselves. Which letter?', 'Reverse', 'Combine', 'Substitute', 'The customer does what the cashier did.'], ['Best time to criticise the ideas:', 'After the list is complete', 'At once', 'Never', 'Early criticism stops the flow.']] },
  design: {
    w: ['Empathise: watch five people do the real task. Say little.', 'Define: "[User] needs [need] because [what you learned]."', 'Ideate: 20 ideas in 15 minutes.', 'Prototype: paper, tape, one hour.', 'Test: let them use it. Note where they stop.'],
    m: ['Asking "would you use this?" People are polite.', 'Falling in love with the first prototype.'],
    z: [['A prototype should be:', 'Cheap and quick', 'Perfect', 'Expensive', 'You want to learn before you spend.'], ['Users misread your sign. What do you do?', 'Change the sign', 'Explain it to them', 'Choose other users', 'The design failed, not the people.']] },
  priority: {
    w: s => [`Impact ${s.i}, effort ${s.e}. Impact for each unit of effort = ${s.i} ÷ ${s.e} = ${fmt(s.i / s.e, 1)}.`, 'High impact, low effort: do now. High impact, high effort: plan as a project.', 'Low impact, low effort: fill spare time. Low impact, high effort: drop.', 'Example: four ideas with 9/3, 8/8, 3/2 and 2/9 give 3.0, 1.0, 1.5 and 0.2.', 'Start with the first, then plan the second.'],
    m: ['Only easy jobs. The large projects never start.', 'Scoring alone. Different people see different efforts.'],
    z: [['High impact and high effort. What now?', 'Plan it as a project', 'Do it today', 'Drop it', 'It is worth it, but it needs time and people.'], ['Two ideas are both 6/6. How do you decide?', 'Which one you can test sooner', 'Which one is louder', 'Alphabetical order', 'Early learning breaks the tie.']] }
});

more('cps', {
  fermi: {
    w: s => { const c = s.n * 1000 * s.b / 100, m = c * s.p, f = Math.pow(s.u, Math.SQRT2); return [`${fmt(s.n * 1000)} passengers × ${s.b}% = ${fmt(c)} cups.`, `${fmt(c)} × ₹${s.p} = ${rs(m)}.`, `Two guesses are unsure by ${s1(s.u, 2)} times each. Together: ${s1(s.u, 2)}^1.41 = ${fmt(f, 2)}.`, `Range: ${rs(m / f)} to ${rs(m * f)}.`]; },
    m: ['Giving one exact number, such as 1,83,427.', 'Making ten guesses when three are enough.'],
    z: [['A city of 1 crore people, 4 in a home, one TV in 80% of homes. TVs:', '20 lakh', '80 lakh', '2 crore', '25 lakh homes × 0.8.'], ['Which guess do you check first?', 'The one you are least sure of', 'The first one', 'The smallest', 'It moves the answer the most.']] },
  bayes: {
    w: s => { const a = 10 * s.p, t = a * s.s / 100, f = (1000 - a) * s.f / 100; return [`Take 1,000 people. ${s1(a)} have it and ${s1(1000 - a)} do not.`, `The test finds ${s.s}% of ${s1(a)} = ${fmt(t, 1)}.`, `False alarms: ${s1(s.f)}% of ${s1(1000 - a)} = ${fmt(f, 1)}.`, `Of ${fmt(t + f, 1)} who test yes, ${fmt(t, 1)} have it: ${pct(t / (t + f || 1))}.`]; },
    m: ['Mixing up "the test is 90% right" and "I am 90% sure to have it".', 'Forgetting how rare the thing is.'],
    z: [['1 in 1,000 has a disease. The test finds all and has 1% false alarms. You test yes. The chance:', 'About 9%', '99%', '50%', '1 ÷ (1 + 10).'], ['The disease becomes more common. A positive test then means:', 'More', 'Less', 'The same', 'True cases grow against false alarms.']] },
  game: {
    w: s => [`Both keep: 10 each. Both cut: 6 each. Only one cuts: ${s.a} for it and ${s.b} for the other.`, `If the rival keeps: you get 10 by keeping and ${s.a} by cutting. ${s.a > 10 ? 'Cut.' : 'Keep.'}`, `If the rival cuts: you get ${s.b} by keeping and 6 by cutting. ${s.b < 6 ? 'Cut.' : s.b > 6 ? 'Keep.' : 'Both are equal.'}`, s.a > 10 && s.b < 6 ? 'Cutting is better in both cases. The rival thinks the same, so both end with 6.' : 'The best answer depends on the rival or favours keeping.'],
    m: ['Assuming that the rival will not react.', 'Agreeing on prices with the rival. That is illegal; change the game in legal ways.'],
    z: [['A stable result means:', 'Nobody gains by moving alone', 'Everybody is happy', 'It is the best for all', 'It can still be bad for both.'], ['The same two shops meet each week for years. Keeping the price becomes:', 'Easier', 'Harder', 'Impossible', 'A cut today can be answered tomorrow.']] },
  doubling: {
    w: s => [`Go backwards from the full pond on day 30.`, `Day ${s.d} is ${30 - s.d} doubling${30 - s.d === 1 ? '' : 's'} before that.`, `Covered = 1 ÷ 2^${30 - s.d} = ${pct(2 ** (s.d - 30), 30 - s.d > 6 ? 4 : 1)}.`, 'Money at 8% a year doubles in about 72 ÷ 8 = 9 years.', '₹1 lakh for 36 years: four doublings, ₹16 lakh.'],
    m: ['Judging the speed by what you see today.', 'Expecting it to go on for ever. The pond has an edge.'],
    z: [['A video has 1,000 views and doubles daily. After 10 days:', 'About 10 lakh', '10,000', '20,000', '1,000 × 1,024.'], ['Prices rise by 6% a year. They double in about:', '12 years', '6 years', '17 years', '72 ÷ 6.']] },
  monty: {
    w: s => [`Your first pick is right with 1 ÷ ${s.d} = ${pct(1 / s.d, 1)}.`, `The prize is behind another door with ${pct(1 - 1 / s.d, 1)}.`, `The host opens ${s.d - 2} empty door${s.d - 2 === 1 ? '' : 's'}. This never touches the prize.`, `So the one other door left holds all of the ${pct(1 - 1 / s.d, 1)}. Switch.`],
    m: ['Thinking "two doors, so fifty-fifty".', 'Using the rule when the host does not know where the prize is.'],
    z: [['100 doors, and the host opens 98 empty ones. Switching wins:', '99%', '50%', '1%', 'Only a right first pick (1%) loses.'], ['Why does switching help?', 'The host’s choice gives information', 'Luck changes', 'The second door is newer', 'The host must avoid the prize.']] }
});
})(typeof Learn !== 'undefined' ? Learn : window.Learn);
