(function () {
  'use strict';
  // [Replace with approved copy] Messages for each day, 1 to 24: [tag, title, body].
  var MESSAGES = [
    ['Welcome', 'The lights are on. Because of you.', 'Twenty-four days, twenty-four thank-yous. Each door is a small way of saying what this year looked like from where we stand: steady, because you were.'],
    ['Appreciation', 'Quiet work, loud impact.', 'Nobody thinks about the grid, the pipes or the pressure until something stops. They do not notice you because you are so good at this. We do.'],
    ['Safety', 'Home safe is the only finish line.', 'Every job matters. Getting back to the people who are waiting for you matters more. Thank you for choosing the safe way, every single time.'],
    ['Teamwork', 'Nobody keeps a city running alone.', 'Control room, field crews, billing, customer care, engineering. Different jobs, one promise kept. Today, thank the person whose work makes yours possible.'],
    ['Energy tip', 'One degree, felt everywhere.', 'You know better than anyone what a unit of energy costs to produce. Try turning the thermostat down one degree tonight and notice how little you miss it.'],
    ['Gratitude', 'To the night shift.', 'While most of us sleep, you watch the dials, answer the calls and stand ready. The quiet hours are the hardest to work. Thank you for holding them.'],
    ['Wellbeing', 'Take your breaks. Really.', 'A tired team is not a safe team. Step away, eat something warm, call someone you love. Resting is part of doing this job well.'],
    ['Appreciation', 'Storm season, handled.', 'When the weather turned, you were already on the way. Wet boots, long hours, little credit. This door is for every call-out you answered this year.'],
    ['Community', 'Every drop counts. So does every one of you.', 'Clean water at a kitchen tap is a small miracle that happens thousands of times a day because of your care. Take a moment to be proud of that.'],
    ['Teamwork', 'The handover is a promise.', 'A clear note, a patient explanation, a quick call. The best handovers are generous ones. Thank you for always leaving things better for the next person.'],
    ['Fun fact', 'The first electric tree.', 'Electric Christmas tree lights were first strung in 1882, only a few years after the first power stations. People who work in energy have been part of the holidays ever since.'],
    ['Growth', 'Learning counts as work.', 'The training you finished, the question you asked, the colleague you taught. Skills are the real infrastructure. Thank you for investing in them.'],
    ['Appreciation', 'Behind every call, a person you helped.', 'A restored supply, a patient answer, a bill finally explained. These small moments land in someone\u2019s life more than you will ever hear about.'],
    ['Wellbeing', 'Unplug, on purpose.', 'The best engineers know when to switch off. Tonight, silence one notification, put down one device and let your mind idle. It will thank you.'],
    ['Teamwork', 'Field, desk and control room: one crew.', 'Whichever place you work from, you are on the same team with the same goal. Send a message to someone in a different part of the company today.'],
    ['Safety', 'Stop-work is always allowed.', 'If something does not feel right, stop. Nobody has ever regretted pausing to check. Thank you for looking out for each other, and speaking up when it counts.'],
    ['Appreciation', 'You showed up when it was hard.', 'The long outage, the difficult shift, the week nothing went to plan. You did not just cope with it. You carried others through it.'],
    ['Community', 'Your neighbours noticed.', 'Behind the meter and the manhole is a community that depends on you. Their warm homes and lit streets are your handwriting on the winter.'],
    ['Energy tip', 'A gift idea: LED lights.', 'If you are decorating, LED lights use far less energy than old filament strings and run much cooler. A small change that suits the people who care about every kilowatt.'],
    ['Wellbeing', 'Rest is part of the plan.', 'Whatever the holidays look like for you, give yourself permission to slow down. You have earned a proper pause, not a half-working one.'],
    ['Gratitude', 'The longest night, kept lit.', 'Today is the winter solstice, the longest night of the year in the north. It is also the night people lean on you most. Thank you for keeping it bright.'],
    ['Appreciation', 'Thank your families too.', 'Cancelled plans, late dinners, phone calls taken in the hallway. The people at home are part of this team. Tell them what they mean to you.'],
    ['Looking back', 'Look how far we have come.', 'Think of one thing you handled this year that you could not have done twelve months ago. That is growth, and it belongs to you.'],
    ['Merry Christmas', 'Thank you. Truly.', 'Whether you are at home or on call tonight, you are part of something that matters. Merry Christmas, and thank you for everything you do.']
  ];

  var KEY = 'advent-opened';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var doors = Array.prototype.slice.call(document.querySelectorAll('.door'));
  var wall = document.getElementById('wall');
  var wrap = document.getElementById('wall-wrap');
  var previewBtn = document.getElementById('preview');
  var preview = false, opened = {}, selected = null, lockedDay = 0;

  // ?day=N lets you test any date, e.g. advent/index.html?day=12
  var qd = parseInt(new URLSearchParams(location.search).get('day'), 10);
  function today() {
    if (qd >= 1) return Math.min(24, qd);
    var now = new Date();
    return now.getMonth() === 11 ? Math.min(24, now.getDate()) : 0;
  }
  try { opened = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}

  function el(id) { return document.getElementById(id); }
  function show(id, on) { el(id).hidden = !on; }

  function render() {
    var t = today(), unlocked = preview ? 24 : t, count = 0;
    doors.forEach(function (d) {
      var n = +d.dataset.day, locked = n > unlocked, isOpen = !!opened[n] && !locked;
      if (isOpen) count++;
      d.classList.toggle('locked', locked);
      d.classList.toggle('open', isOpen);
      d.classList.toggle('selected', isOpen && selected === n);
      d.setAttribute('aria-label', locked ? 'Door ' + n + ', locked until December ' + n : isOpen ? 'Door ' + n + ', opened. Read message' : 'Door ' + n + ', open it');
    });
    el('opened-count').textContent = count + ' of 24 doors opened';
    el('avail-count').textContent = unlocked + ' available';
    el('bar-fill').style.width = Math.round(count / 24 * 100) + '%';
    el('today-label').textContent = t > 0 ? 'Today is December ' + t + (t >= 24 ? '. All doors are open.' : '. Door ' + t + ' is ready.') : 'Doors open daily from December 1.';
    previewBtn.textContent = preview ? 'Back to today' : 'Preview all 24 days';
    previewBtn.setAttribute('aria-pressed', preview);

    var hasSel = selected && opened[selected] && selected <= unlocked;
    show('card-day', hasSel); show('card-tag', hasSel); show('card-sign', hasSel);
    if (hasSel) {
      var m = MESSAGES[selected - 1];
      el('card-day').textContent = selected; el('card-tag').textContent = m[0];
      el('card-title').textContent = m[1]; el('card-body').textContent = m[2];
    } else if (lockedDay) {
      el('card-title').textContent = 'Door ' + lockedDay + ' is waiting.';
      el('card-body').textContent = 'It opens on December ' + lockedDay + '. Some things are worth waiting for.';
    } else {
      el('card-title').textContent = 'Choose a door.';
      el('card-body').textContent = t > 0 ? 'Doors up to December ' + unlocked + ' are open. Click one to read its message.' : 'The first door opens on December 1. Use \u201cPreview all 24 days\u201d to look inside early.';
    }
  }

  function openDoor(n) {
    opened[n] = true; selected = n; lockedDay = 0;
    try { localStorage.setItem(KEY, JSON.stringify(opened)); } catch (e) {}
    render();
  }

  doors.forEach(function (d) {
    d.addEventListener('click', function () {
      var n = +d.dataset.day;
      if (n > (preview ? 24 : today())) { selected = null; lockedDay = n; render(); }
      else openDoor(n);
    });
  });
  previewBtn.addEventListener('click', function () { preview = !preview; lockedDay = 0; render(); });

  if (!reduce) {
    wrap.addEventListener('mousemove', function (e) {
      var r = wrap.getBoundingClientRect();
      wall.style.setProperty('--tx', ((e.clientX - r.left) / r.width - .5) * 10 + 'deg');
      wall.style.setProperty('--ty', -((e.clientY - r.top) / r.height - .5) * 7 + 'deg');
    });
    wrap.addEventListener('mouseleave', function () { wall.style.setProperty('--tx', '0deg'); wall.style.setProperty('--ty', '0deg'); });
  }

  // Snow
  var snow = document.querySelector('.snow');
  if (!reduce) {
    for (var i = 0; i < 34; i++) {
      var f = document.createElement('span'), s = 3 + (i * 7) % 5;
      f.className = 'flake';
      f.style.cssText = 'left:' + ((i * 37) % 100) + '%;width:' + s + 'px;height:' + s + 'px;opacity:' + (0.35 + ((i * 11) % 6) / 10) + ';animation-duration:' + (11 + (i * 13) % 12) + 's;animation-delay:-' + ((i * 5) % 18) + 's';
      snow.appendChild(f);
    }
  }

  var t0 = today();
  if (t0 > 0) { selected = t0; }
  render();
  if (t0 > 0 && !opened[t0]) setTimeout(function () { openDoor(t0); }, 900);
})();
